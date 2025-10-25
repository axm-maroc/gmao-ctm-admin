import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { SiteForm } from "@/components/forms/SiteForm";
import { Plus, Search, MapPin, Building2, CheckCircle, XCircle } from "lucide-react";
import { useLocation } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Sites() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const { data: sites, isLoading } = trpc.sites.getAll.useQuery();
  const { data: equipements } = trpc.equipements.getAll.useQuery();

  const getEquipementCount = (siteId: number) => {
    return equipements?.filter((e) => e.siteId === siteId).length || 0;
  };

  const filteredSites = sites?.filter(
    (site) =>
      site.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      site.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      site.ville?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: sites?.length || 0,
    actifs: sites?.filter((s) => s.actif).length || 0,
    inactifs: sites?.filter((s) => !s.actif).length || 0,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des sites</h1>
            <p className="text-gray-600 mt-1">Sites et localisations géographiques</p>
          </div>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Nouveau site
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Total sites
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
                Sites actifs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.actifs}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <XCircle className="h-4 w-4" />
                Sites inactifs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{stats.inactifs}</div>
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
                placeholder="Rechercher par code, nom ou ville..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Sites Grid */}
        {isLoading ? (
          <div className="text-center py-8">Chargement...</div>
        ) : filteredSites && filteredSites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSites.map((site) => {
              const equipementCount = getEquipementCount(site.id);
              return (
                <Card key={site.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-lg">
                          <MapPin className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{site.nom}</CardTitle>
                          <p className="text-sm text-gray-500">{site.code}</p>
                        </div>
                      </div>
                      {site.actif ? (
                        <Badge className="bg-green-100 text-green-800">Actif</Badge>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-800">Inactif</Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2">
                      {site.adresse && (
                        <div className="text-sm">
                          <span className="text-gray-600">Adresse:</span>
                          <p className="text-gray-900">{site.adresse}</p>
                        </div>
                      )}
                      <div className="text-sm flex items-center gap-2">
                        <span className="text-gray-600">Localisation:</span>
                        <span className="text-gray-900">
                          {site.ville}
                          {site.codePostal && `, ${site.codePostal}`}
                        </span>
                      </div>
                      {site.pays && (
                        <div className="text-sm flex items-center gap-2">
                          <span className="text-gray-600">Pays:</span>
                          <span className="text-gray-900">{site.pays}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-600">
                            {equipementCount} équipement{equipementCount !== 1 ? "s" : ""}
                          </span>
                        </div>
                        {site.latitude && site.longitude && (
                          <Badge variant="outline" className="text-xs">
                            GPS: {parseFloat(site.latitude).toFixed(4)}, {parseFloat(site.longitude).toFixed(4)}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        Détails
                      </Button>
                      <Button variant="ghost" size="sm" className="flex-1">
                        Équipements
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
              <p>Aucun site trouvé</p>
              {searchTerm && (
                <Button variant="link" onClick={() => setSearchTerm("")} className="mt-2">
                  Réinitialiser la recherche
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Sites Table (alternative view) */}
        <Card>
          <CardHeader>
            <CardTitle>Vue tableau</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Chargement...</div>
            ) : filteredSites && filteredSites.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Nom</TableHead>
                      <TableHead>Adresse</TableHead>
                      <TableHead>Ville</TableHead>
                      <TableHead>Pays</TableHead>
                      <TableHead>Équipements</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSites.map((site) => (
                      <TableRow key={site.id}>
                        <TableCell className="font-medium">{site.code}</TableCell>
                        <TableCell>{site.nom}</TableCell>
                        <TableCell>{site.adresse || "-"}</TableCell>
                        <TableCell>
                          {site.ville}
                          {site.codePostal && ` (${site.codePostal})`}
                        </TableCell>
                        <TableCell>{site.pays || "-"}</TableCell>
                        <TableCell>{getEquipementCount(site.id)}</TableCell>
                        <TableCell>
                          {site.actif ? (
                            <Badge className="bg-green-100 text-green-800">Actif</Badge>
                          ) : (
                            <Badge className="bg-gray-100 text-gray-800">Inactif</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => setLocation(`/sites/${site.id}`)}>Détails</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p>Aucun site trouvé</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

