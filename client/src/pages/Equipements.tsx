import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { EquipementForm } from "@/components/forms/EquipementForm";
import { Plus, Search, AlertCircle, CheckCircle, Clock, XCircle } from "lucide-react";
import { useLocation } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Equipements() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const { data: equipements, isLoading } = trpc.equipements.getAll.useQuery();
  const { data: sites } = trpc.sites.getAll.useQuery();
  const { data: categories } = trpc.categoriesEquipement.getAll.useQuery();

  const filteredEquipements = equipements?.filter(
    (eq) =>
      eq.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatutBadge = (statut: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: any }> = {
      operationnel: { variant: "default", icon: CheckCircle },
      en_panne: { variant: "destructive", icon: XCircle },
      en_maintenance: { variant: "secondary", icon: Clock },
      hors_service: { variant: "outline", icon: AlertCircle },
      en_attente: { variant: "secondary", icon: Clock },
    };
    const config = variants[statut] || variants.operationnel;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {statut.replace("_", " ")}
      </Badge>
    );
  };

  const getCriticiteBadge = (criticite: string) => {
    const colors: Record<string, string> = {
      faible: "bg-green-100 text-green-800",
      moyenne: "bg-yellow-100 text-yellow-800",
      haute: "bg-orange-100 text-orange-800",
      critique: "bg-red-100 text-red-800",
    };
    return (
      <Badge className={colors[criticite] || colors.moyenne}>
        {criticite}
      </Badge>
    );
  };

  const getSiteName = (siteId: number) => {
    return sites?.find((s) => s.id === siteId)?.nom || "-";
  };

  const getCategoryName = (categorieId: number) => {
    return categories?.find((c) => c.id === categorieId)?.nom || "-";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des équipements</h1>
            <p className="text-gray-600 mt-1">Inventaire technique du parc équipement</p>
          </div>
          <EquipementForm />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Total équipements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{equipements?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Opérationnels</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {equipements?.filter((e) => e.statut === "operationnel").length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">En panne</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {equipements?.filter((e) => e.statut === "en_panne").length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">En maintenance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {equipements?.filter((e) => e.statut === "en_maintenance").length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <Card>
          <CardHeader>
            <CardTitle>Recherche et filtres</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par code, nom ou description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Equipment Table */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des équipements ({filteredEquipements?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Chargement...</div>
            ) : filteredEquipements && filteredEquipements.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Nom</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Site</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Criticité</TableHead>
                      <TableHead>Fabricant</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEquipements.map((equipement) => (
                      <TableRow key={equipement.id}>
                        <TableCell className="font-medium">{equipement.code}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{equipement.nom}</div>
                            {equipement.description && (
                              <div className="text-xs text-gray-500 truncate max-w-xs">
                                {equipement.description}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{getCategoryName(equipement.categorieId)}</TableCell>
                        <TableCell>{getSiteName(equipement.siteId)}</TableCell>
                        <TableCell>{getStatutBadge(equipement.statut)}</TableCell>
                        <TableCell>{getCriticiteBadge(equipement.criticite)}</TableCell>
                        <TableCell>{equipement.fabricant || "-"}</TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setLocation(`/equipements/${equipement.id}`)}
                          >
                            Détails
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p>Aucun équipement trouvé</p>
                {searchTerm && (
                  <Button
                    variant="link"
                    onClick={() => setSearchTerm("")}
                    className="mt-2"
                  >
                    Réinitialiser la recherche
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

