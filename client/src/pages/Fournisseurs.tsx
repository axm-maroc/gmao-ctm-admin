import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { FournisseurForm } from "@/components/forms/FournisseurForm";
import { Plus, Search, Building, Phone, Mail, CheckCircle, XCircle } from "lucide-react";
import { useLocation } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Fournisseurs() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const { data: fournisseurs, isLoading } = trpc.fournisseurs.getAll.useQuery();
  const { data: contrats } = trpc.contrats.getAll.useQuery();
  // const { data: commandes } = trpc.commandes.getAll.useQuery();

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      pieces: "bg-blue-100 text-blue-800",
      service: "bg-green-100 text-green-800",
      mixte: "bg-purple-100 text-purple-800",
    };
    return <Badge className={colors[type] || colors.mixte}>{type}</Badge>;
  };

  const getContratCount = (fournisseurId: number) => {
    return contrats?.filter((c) => c.fournisseurId === fournisseurId && c.statut === "actif").length || 0;
  };

  const getCommandeCount = (fournisseurId: number) => {
    // return commandes?.filter((c: any) => c.fournisseurId === fournisseurId).length || 0;
    return 0; // TODO: Implement when commandes router is available
  };

  const filteredFournisseurs = fournisseurs?.filter(
    (f) =>
      f.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: fournisseurs?.length || 0,
    actifs: fournisseurs?.filter((f) => f.actif).length || 0,
    pieces: fournisseurs?.filter((f) => f.type === "pieces").length || 0,
    services: fournisseurs?.filter((f) => f.type === "service").length || 0,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des fournisseurs</h1>
            <p className="text-gray-600 mt-1">Portefeuille fournisseurs et prestataires</p>
          </div>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Nouveau fournisseur
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Building className="h-4 w-4" />
                Total fournisseurs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Actifs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.actifs}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Pièces</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.pieces}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Services</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.services}</div>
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
                placeholder="Rechercher par code, nom ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Fournisseurs Grid */}
        {isLoading ? (
          <div className="text-center py-8">Chargement...</div>
        ) : filteredFournisseurs && filteredFournisseurs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFournisseurs.map((fournisseur) => {
              const contratsActifs = getContratCount(fournisseur.id);
              const totalCommandes = getCommandeCount(fournisseur.id);
              return (
                <Card key={fournisseur.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-lg">
                          <Building className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{fournisseur.nom}</CardTitle>
                          <p className="text-sm text-gray-500">{fournisseur.code}</p>
                        </div>
                      </div>
                      {fournisseur.actif ? (
                        <Badge className="bg-green-100 text-green-800">Actif</Badge>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-800">Inactif</Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      {getTypeBadge(fournisseur.type)}
                      {fournisseur.delaiLivraison && (
                        <span className="text-xs text-gray-500">{fournisseur.delaiLivraison} jours</span>
                      )}
                    </div>

                    <div className="space-y-2">
                      {fournisseur.telephone && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-900">{fournisseur.telephone}</span>
                        </div>
                      )}
                      {fournisseur.email && (
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-900 truncate">{fournisseur.email}</span>
                        </div>
                      )}
                      {fournisseur.adresse && (
                        <div className="text-sm text-gray-600">{fournisseur.adresse}</div>
                      )}
                    </div>

                    <div className="pt-3 border-t grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Contrats actifs</p>
                        <p className="text-lg font-semibold text-blue-600">{contratsActifs}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Commandes</p>
                        <p className="text-lg font-semibold text-green-600">{totalCommandes}</p>
                      </div>
                    </div>

                    {fournisseur.contactPrincipal && (
                      <div className="pt-2 border-t">
                        <p className="text-xs text-gray-500">Contact principal</p>
                        <p className="text-sm font-medium text-gray-900">{fournisseur.contactPrincipal}</p>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        Détails
                      </Button>
                      <Button variant="ghost" size="sm" className="flex-1">
                        Contrats
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12 text-gray-500">
              <p>Aucun fournisseur trouvé</p>
              {searchTerm && (
                <Button variant="link" onClick={() => setSearchTerm("")} className="mt-2">
                  Réinitialiser la recherche
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Fournisseurs Table */}
        <Card>
          <CardHeader>
            <CardTitle>Vue tableau</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Chargement...</div>
            ) : filteredFournisseurs && filteredFournisseurs.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Nom</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Téléphone</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Délai livraison</TableHead>
                      <TableHead>Contrats actifs</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredFournisseurs.map((fournisseur) => (
                      <TableRow key={fournisseur.id}>
                        <TableCell className="font-medium">{fournisseur.code}</TableCell>
                        <TableCell>{fournisseur.nom}</TableCell>
                        <TableCell>{getTypeBadge(fournisseur.type)}</TableCell>
                        <TableCell>{fournisseur.contactPrincipal || "-"}</TableCell>
                        <TableCell>{fournisseur.telephone || "-"}</TableCell>
                        <TableCell>{fournisseur.email || "-"}</TableCell>
                        <TableCell>
                          {fournisseur.delaiLivraison ? `${fournisseur.delaiLivraison} jours` : "-"}
                        </TableCell>
                        <TableCell>{getContratCount(fournisseur.id)}</TableCell>
                        <TableCell>
                          {fournisseur.actif ? (
                            <Badge className="bg-green-100 text-green-800">Actif</Badge>
                          ) : (
                            <Badge className="bg-gray-100 text-gray-800">Inactif</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => setLocation(`/fournisseurs/${fournisseur.id}`)}>Détails</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p>Aucun fournisseur trouvé</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

