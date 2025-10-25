import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { PieceForm } from "@/components/forms/PieceForm";
import { MouvementStockDialog } from "@/components/forms/MouvementStockDialog";
import { Plus, Search, Package, AlertTriangle, TrendingDown } from "lucide-react";
import { useLocation } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Stock() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("toutes");
  const { data: pieces, isLoading } = trpc.pieces.getAll.useQuery();
  const { data: piecesStockFaible } = trpc.pieces.getStockFaible.useQuery();
  const { data: categories } = trpc.categoriesPieces.getAll.useQuery();
  const { data: fournisseurs } = trpc.fournisseurs.getAll.useQuery();

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      piece_rechange: "bg-blue-100 text-blue-800",
      consommable: "bg-green-100 text-green-800",
      epi: "bg-orange-100 text-orange-800",
      outil: "bg-purple-100 text-purple-800",
    };
    return (
      <Badge className={colors[type] || colors.piece_rechange}>
        {type.replace("_", " ")}
      </Badge>
    );
  };

  const getStockStatus = (piece: any) => {
    if (piece.stockActuel <= piece.seuilAlerte) {
      return (
        <Badge className="bg-red-100 text-red-800 flex items-center gap-1">
          <AlertTriangle className="h-3 w-3" />
          Critique
        </Badge>
      );
    } else if (piece.stockActuel <= piece.stockMin) {
      return (
        <Badge className="bg-orange-100 text-orange-800 flex items-center gap-1">
          <TrendingDown className="h-3 w-3" />
          Faible
        </Badge>
      );
    } else if (piece.stockActuel >= piece.stockMax) {
      return <Badge className="bg-gray-100 text-gray-800">Surstockage</Badge>;
    }
    return <Badge className="bg-green-100 text-green-800">Normal</Badge>;
  };

  const getCategoryName = (categorieId: number) => {
    return categories?.find((c) => c.id === categorieId)?.nom || "-";
  };

  const getFournisseurName = (fournisseurId: number | null) => {
    if (!fournisseurId) return "-";
    return fournisseurs?.find((f) => f.id === fournisseurId)?.nom || "-";
  };

  const filteredPieces = pieces?.filter((piece) => {
    const matchesSearch =
      piece.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      piece.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      piece.reference?.toLowerCase().includes(searchTerm.toLowerCase());

    if (activeTab === "toutes") return matchesSearch;
    if (activeTab === "pieces") return matchesSearch && piece.type === "piece_rechange";
    if (activeTab === "consommables") return matchesSearch && piece.type === "consommable";
    if (activeTab === "epi") return matchesSearch && piece.type === "epi";
    if (activeTab === "stock_faible") {
      return matchesSearch && (piece.stockActuel || 0) <= (piece.seuilAlerte || 0);
    }
    return matchesSearch;
  });

  const stats = {
    total: pieces?.length || 0,
    pieces: pieces?.filter((p) => p.type === "piece_rechange").length || 0,
    consommables: pieces?.filter((p) => p.type === "consommable").length || 0,
    epi: pieces?.filter((p) => p.type === "epi").length || 0,
    stockFaible: piecesStockFaible?.length || 0,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion du stock & EPI</h1>
            <p className="text-gray-600 mt-1">Inventaire des pièces de rechange et équipements</p>
          </div>
          <PieceForm />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Package className="h-4 w-4" />
                Total pièces
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Pièces rechange</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.pieces}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Consommables</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.consommables}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">EPI</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.epi}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Stock faible
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.stockFaible}</div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardHeader>
            <CardTitle>Recherche</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher par code, nom ou référence..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Stock Table */}
        <Card>
          <CardHeader>
            <CardTitle>Inventaire du stock</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="toutes">Toutes ({stats.total})</TabsTrigger>
                <TabsTrigger value="pieces">Pièces ({stats.pieces})</TabsTrigger>
                <TabsTrigger value="consommables">Consommables ({stats.consommables})</TabsTrigger>
                <TabsTrigger value="epi">EPI ({stats.epi})</TabsTrigger>
                <TabsTrigger value="stock_faible">
                  <AlertTriangle className="h-4 w-4 mr-1" />
                  Stock faible ({stats.stockFaible})
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab}>
                {isLoading ? (
                  <div className="text-center py-8">Chargement...</div>
                ) : filteredPieces && filteredPieces.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Code</TableHead>
                          <TableHead>Nom</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Catégorie</TableHead>
                          <TableHead>Stock actuel</TableHead>
                          <TableHead>Seuil alerte</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead>Prix unitaire</TableHead>
                          <TableHead>Fournisseur</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredPieces.map((piece) => (
                          <TableRow key={piece.id}>
                            <TableCell className="font-medium">{piece.code}</TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{piece.nom}</div>
                                {piece.reference && (
                                  <div className="text-xs text-gray-500">Réf: {piece.reference}</div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{getTypeBadge(piece.type)}</TableCell>
                            <TableCell>{getCategoryName(piece.categorieId)}</TableCell>
                            <TableCell>
                              <span className="font-medium">
                                {piece.stockActuel} {piece.unite}
                              </span>
                            </TableCell>
                            <TableCell>
                              {piece.seuilAlerte} {piece.unite}
                            </TableCell>
                            <TableCell>{getStockStatus(piece)}</TableCell>
                            <TableCell>{(piece.prixUnitaire || 0).toFixed(2)} €</TableCell>
                            <TableCell>{getFournisseurName(piece.fournisseurId)}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setLocation(`/pieces/${piece.id}`)}
                                >
                                  Détails
                                </Button>
                                {(piece.stockActuel || 0) <= (piece.seuilAlerte || 0) && (
                                  <MouvementStockDialog
                                    pieceId={piece.id}
                                    pieceNom={piece.nom}
                                    stockActuel={piece.stockActuel || 0}
                                    stockMin={piece.stockMin || 0}
                                    unite={piece.unite || "unité"}
                                    type="reappro"
                                  />
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <p>Aucune pièce trouvée</p>
                    {searchTerm && (
                      <Button variant="link" onClick={() => setSearchTerm("")} className="mt-2">
                        Réinitialiser la recherche
                      </Button>
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

