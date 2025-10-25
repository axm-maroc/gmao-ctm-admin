import { useLocation } from "wouter";
import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { ContratForm } from "@/components/forms/ContratForm";
import { Plus, FileText, AlertTriangle, CheckCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Contrats() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("tous");
  const { data: contrats, isLoading } = trpc.contrats.getAll.useQuery();
  const { data: contratsExpirant } = trpc.contrats.getExpirantBientot.useQuery({ jours: 60 });
  const { data: fournisseurs } = trpc.fournisseurs.getAll.useQuery();
  const { data: equipements } = trpc.equipements.getAll.useQuery();

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      maintenance: "bg-blue-100 text-blue-800",
      garantie: "bg-green-100 text-green-800",
      location: "bg-purple-100 text-purple-800",
      service: "bg-orange-100 text-orange-800",
    };
    return <Badge className={colors[type] || colors.maintenance}>{type}</Badge>;
  };

  const getStatutBadge = (statut: string) => {
    const variants: Record<string, { color: string; icon: any }> = {
      actif: { color: "bg-green-100 text-green-800", icon: CheckCircle },
      expire: { color: "bg-red-100 text-red-800", icon: AlertTriangle },
      suspendu: { color: "bg-orange-100 text-orange-800", icon: AlertTriangle },
      resilie: { color: "bg-gray-100 text-gray-800", icon: AlertTriangle },
    };
    const config = variants[statut] || variants.actif;
    const Icon = config.icon;
    return (
      <Badge className={`${config.color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {statut}
      </Badge>
    );
  };

  const getFournisseurName = (fournisseurId: number | null) => {
    if (!fournisseurId) return "-";
    return fournisseurs?.find((f) => f.id === fournisseurId)?.nom || "-";
  };

  const getEquipementName = (equipementId: number | null) => {
    if (!equipementId) return "Tous équipements";
    return equipements?.find((e) => e.id === equipementId)?.nom || "-";
  };

  const getJoursRestants = (dateFin: Date) => {
    const now = new Date();
    const fin = new Date(dateFin);
    const diff = Math.ceil((fin.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const filteredContrats = contrats?.filter((contrat) => {
    if (activeTab === "tous") return true;
    if (activeTab === "actifs") return contrat.statut === "actif";
    if (activeTab === "expirant") {
      const joursRestants = getJoursRestants(contrat.dateFin);
      return contrat.statut === "actif" && joursRestants <= 60 && joursRestants > 0;
    }
    if (activeTab === "expires") return contrat.statut === "expire";
    return true;
  });

  const stats = {
    total: contrats?.length || 0,
    actifs: contrats?.filter((c) => c.statut === "actif").length || 0,
    expirant: contratsExpirant?.length || 0,
    expires: contrats?.filter((c) => c.statut === "expire").length || 0,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des contrats</h1>
            <p className="text-gray-600 mt-1">Contrats de maintenance, garanties et services</p>
          </div>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Nouveau contrat
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Total contrats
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
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Expirant bientôt
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.expirant}</div>
              <p className="text-xs text-gray-500 mt-1">Dans les 60 jours</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Expirés</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.expires}</div>
            </CardContent>
          </Card>
        </div>

        {/* Contrats Table */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des contrats</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="tous">Tous ({stats.total})</TabsTrigger>
                <TabsTrigger value="actifs">Actifs ({stats.actifs})</TabsTrigger>
                <TabsTrigger value="expirant">
                  <AlertTriangle className="h-4 w-4 mr-1" />
                  Expirant ({stats.expirant})
                </TabsTrigger>
                <TabsTrigger value="expires">Expirés ({stats.expires})</TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab}>
                {isLoading ? (
                  <div className="text-center py-8">Chargement...</div>
                ) : filteredContrats && filteredContrats.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Numéro</TableHead>
                          <TableHead>Nom</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Fournisseur</TableHead>
                          <TableHead>Équipement</TableHead>
                          <TableHead>Date début</TableHead>
                          <TableHead>Date fin</TableHead>
                          <TableHead>Jours restants</TableHead>
                          <TableHead>Montant</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredContrats.map((contrat) => {
                          const joursRestants = getJoursRestants(contrat.dateFin);
                          return (
                            <TableRow key={contrat.id}>
                              <TableCell className="font-medium">{contrat.numero}</TableCell>
                              <TableCell>
                                <div>
                                  <div className="font-medium">{contrat.nom}</div>
                                  {contrat.description && (
                                    <div className="text-xs text-gray-500 truncate max-w-xs">
                                      {contrat.description}
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>{getTypeBadge(contrat.type)}</TableCell>
                              <TableCell>{getFournisseurName(contrat.fournisseurId)}</TableCell>
                              <TableCell>{getEquipementName(contrat.equipementId)}</TableCell>
                              <TableCell>
                                {new Date(contrat.dateDebut).toLocaleDateString("fr-FR")}
                              </TableCell>
                              <TableCell>
                                {new Date(contrat.dateFin).toLocaleDateString("fr-FR")}
                              </TableCell>
                              <TableCell>
                                <span
                                  className={`font-medium ${
                                    joursRestants <= 0
                                      ? "text-red-600"
                                      : joursRestants <= 30
                                      ? "text-orange-600"
                                      : joursRestants <= 60
                                      ? "text-yellow-600"
                                      : "text-gray-600"
                                  }`}
                                >
                                  {joursRestants > 0 ? `${joursRestants} jours` : "Expiré"}
                                </span>
                              </TableCell>
                              <TableCell>
                                {(contrat.montant || 0) > 0
                                  ? `${(contrat.montant || 0).toLocaleString()} ${contrat.devise}`
                                  : "Gratuit"}
                              </TableCell>
                              <TableCell>{getStatutBadge(contrat.statut)}</TableCell>
                              <TableCell>
                                <Button variant="ghost" size="sm" onClick={() => setLocation(`/contrats/${contrat.id}`)}>Détails</Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <p>Aucun contrat trouvé</p>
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

