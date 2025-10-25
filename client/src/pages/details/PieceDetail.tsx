import { useParams, useLocation } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, TrendingUp, TrendingDown, Package, AlertTriangle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MouvementStockDialog } from "@/components/forms/MouvementStockDialog";
import { AjusterCMPDialog } from "@/components/forms/AjusterCMPDialog";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function PieceDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const pieceId = parseInt(id || "0");

  const { data: piece, isLoading } = trpc.pieces.getById.useQuery({ id: pieceId });
  const { data: mouvements } = trpc.mouvementsStock.getByPiece.useQuery({ pieceId, limit: 50 });
  const { data: categories } = trpc.categoriesPieces.getAll.useQuery();
  const { data: fournisseurs } = trpc.fournisseurs.getAll.useQuery();
  const { data: historiquePrix } = trpc.valorisationStock.getHistoriquePrix.useQuery({ pieceId });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p>Chargement...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!piece) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p>Pièce non trouvée</p>
        </div>
      </DashboardLayout>
    );
  }

  const categorie = categories?.find((c) => c.id === piece.categorieId);
  const fournisseur = fournisseurs?.find((f) => f.id === piece.fournisseurId);

  const getStockStatus = () => {
    if ((piece.stockActuel || 0) <= (piece.seuilAlerte || 0)) {
      return { label: "Critique", color: "bg-red-100 text-red-800", icon: AlertTriangle };
    } else if ((piece.stockActuel || 0) <= (piece.stockMin || 0)) {
      return { label: "Faible", color: "bg-orange-100 text-orange-800", icon: TrendingDown };
    } else if ((piece.stockActuel || 0) >= (piece.stockMax || 0)) {
      return { label: "Surstockage", color: "bg-gray-100 text-gray-800", icon: Package };
    }
    return { label: "Normal", color: "bg-green-100 text-green-800", icon: Package };
  };

  const status = getStockStatus();
  const StatusIcon = status.icon;

  // Préparer les données pour le graphique d'évolution
  const chartData = mouvements?.slice().reverse().map((m, index) => {
    // Calculer le stock après chaque mouvement
    let stockApres = piece.stockActuel || 0;
    for (let i = mouvements.length - 1; i > mouvements.length - 1 - index; i--) {
      const mv = mouvements[i];
      if (mv.type === "entree") {
        stockApres -= mv.quantite;
      } else if (mv.type === "sortie") {
        stockApres += mv.quantite;
      }
    }
    
    return {
      date: new Date(m.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
      stock: stockApres,
      mouvement: m.type === "entree" ? `+${m.quantite}` : m.type === "sortie" ? `-${m.quantite}` : `${m.quantite}`,
    };
  }) || [];

  const getTypeMouvementBadge = (type: string) => {
    const config: Record<string, { label: string; color: string; icon: any }> = {
      entree: { label: "Entrée", color: "bg-green-100 text-green-800", icon: TrendingUp },
      sortie: { label: "Sortie", color: "bg-red-100 text-red-800", icon: TrendingDown },
      ajustement: { label: "Ajustement", color: "bg-blue-100 text-blue-800", icon: Package },
      transfert: { label: "Transfert", color: "bg-purple-100 text-purple-800", icon: Package },
    };
    const { label, color, icon: Icon } = config[type] || config.entree;
    return (
      <Badge className={color}>
        <Icon className="h-3 w-3 mr-1" />
        {label}
      </Badge>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => setLocation("/stock")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{piece.nom}</h1>
              <p className="text-gray-600 mt-1">Code: {piece.code}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MouvementStockDialog
              pieceId={piece.id}
              pieceNom={piece.nom}
              stockActuel={piece.stockActuel || 0}
              stockMin={piece.stockMin || 0}
              unite={piece.unite || "unité"}
              type="entree"
            />
            <AjusterCMPDialog
              pieceId={piece.id}
              pieceNom={piece.nom}
              cmpActuel={piece.coutMoyenPondere || piece.prixUnitaire || 0}
              stockActuel={piece.stockActuel || 0}
              unite={piece.unite || "unité"}
            />
          </div>
        </div>

        {/* Informations principales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Stock actuel</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">
                    {piece.stockActuel} <span className="text-lg text-gray-500">{piece.unite}</span>
                  </div>
                  <Badge className={`${status.color} mt-2`}>
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {status.label}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Seuils</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Minimum:</span>
                  <span className="font-medium">{piece.stockMin} {piece.unite}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Alerte:</span>
                  <span className="font-medium">{piece.seuilAlerte} {piece.unite}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Maximum:</span>
                  <span className="font-medium">{piece.stockMax} {piece.unite}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Informations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Catégorie:</span>
                  <span className="font-medium">{categorie?.nom || "-"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Fournisseur:</span>
                  <span className="font-medium">{fournisseur?.nom || "-"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Prix unitaire:</span>
                  <span className="font-medium">{((piece.prixUnitaire || 0) / 100).toFixed(2)} MAD</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">CMP:</span>
                  <span className="font-medium text-blue-600">{((piece.coutMoyenPondere || piece.prixUnitaire || 0) / 100).toFixed(2)} MAD</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Valorisation:</span>
                  <span className="font-medium text-green-600">{(((piece.coutMoyenPondere || piece.prixUnitaire || 0) * (piece.stockActuel || 0)) / 100).toFixed(2)} MAD</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Graphique d'évolution */}
        {chartData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Évolution du stock</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="stock" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Historique des mouvements */}
        <Card>
          <CardHeader>
            <CardTitle>Historique des mouvements</CardTitle>
          </CardHeader>
          <CardContent>
            {mouvements && mouvements.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Quantité</TableHead>
                    <TableHead>Motif</TableHead>
                    <TableHead>Utilisateur</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mouvements.map((mouvement) => (
                    <TableRow key={mouvement.id}>
                      <TableCell>
                        {new Date(mouvement.createdAt).toLocaleString('fr-FR')}
                      </TableCell>
                      <TableCell>{getTypeMouvementBadge(mouvement.type)}</TableCell>
                      <TableCell>
                        <span className={mouvement.type === "entree" ? "text-green-600" : "text-red-600"}>
                          {mouvement.type === "entree" ? "+" : mouvement.type === "sortie" ? "-" : ""}
                          {mouvement.quantite} {piece.unite}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {mouvement.motif || "-"}
                      </TableCell>
                      <TableCell>Utilisateur #{mouvement.utilisateurId}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>Aucun mouvement enregistré</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

