import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { DemandeForm } from "@/components/forms/DemandeForm";
import { Plus, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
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

export default function Demandes() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("toutes");
  const { data: demandes, isLoading } = trpc.demandes.getAll.useQuery();
  const { data: equipements } = trpc.equipements.getAll.useQuery();
  const { data: sites } = trpc.sites.getAll.useQuery();

  const getStatutBadge = (statut: string) => {
    const variants: Record<string, { color: string; icon: any }> = {
      nouvelle: { color: "bg-blue-100 text-blue-800", icon: AlertCircle },
      en_attente: { color: "bg-yellow-100 text-yellow-800", icon: Clock },
      approuvee: { color: "bg-green-100 text-green-800", icon: CheckCircle },
      rejetee: { color: "bg-red-100 text-red-800", icon: XCircle },
      en_cours: { color: "bg-purple-100 text-purple-800", icon: Clock },
      terminee: { color: "bg-gray-100 text-gray-800", icon: CheckCircle },
    };
    const config = variants[statut] || variants.nouvelle;
    const Icon = config.icon;
    return (
      <Badge className={`${config.color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {statut.replace("_", " ")}
      </Badge>
    );
  };

  const getPrioriteBadge = (priorite: string) => {
    const colors: Record<string, string> = {
      basse: "bg-gray-100 text-gray-800",
      normale: "bg-blue-100 text-blue-800",
      haute: "bg-orange-100 text-orange-800",
      urgente: "bg-red-100 text-red-800",
    };
    return <Badge className={colors[priorite] || colors.normale}>{priorite}</Badge>;
  };

  const getEquipementName = (equipementId: number | null) => {
    if (!equipementId) return "-";
    return equipements?.find((e) => e.id === equipementId)?.nom || "-";
  };

  const getSiteName = (siteId: number | null) => {
    if (!siteId) return "-";
    return sites?.find((s) => s.id === siteId)?.nom || "-";
  };

  const filteredDemandes = demandes?.filter((demande) => {
    if (activeTab === "toutes") return true;
    if (activeTab === "nouvelles") return demande.statut === "nouvelle";
    if (activeTab === "en_attente") return demande.statut === "en_attente";
    if (activeTab === "assignees") return demande.statut === "assignee";
    return true;
  });

  const stats = {
    total: demandes?.length || 0,
    nouvelles: demandes?.filter((d) => d.statut === "nouvelle").length || 0,
    enAttente: demandes?.filter((d) => d.statut === "en_attente").length || 0,
    assignees: demandes?.filter((d) => d.statut === "assignee").length || 0,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Demandes d'intervention</h1>
            <p className="text-gray-600 mt-1">Gestion des demandes de maintenance</p>
          </div>
          <DemandeForm />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Total demandes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Nouvelles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.nouvelles}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">En attente</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.enAttente}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Approuvées</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.assignees}</div>
            </CardContent>
          </Card>
        </div>

        {/* Demandes Table */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des demandes</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="toutes">Toutes ({stats.total})</TabsTrigger>
                <TabsTrigger value="nouvelles">Nouvelles ({stats.nouvelles})</TabsTrigger>
                <TabsTrigger value="en_attente">En attente ({stats.enAttente})</TabsTrigger>
                <TabsTrigger value="assignees">Assignées ({stats.assignees})</TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab}>
                {isLoading ? (
                  <div className="text-center py-8">Chargement...</div>
                ) : filteredDemandes && filteredDemandes.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Numéro</TableHead>
                          <TableHead>Titre</TableHead>
                          <TableHead>Équipement</TableHead>
                          <TableHead>Site</TableHead>
                          <TableHead>Priorité</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead>Date demande</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredDemandes.map((demande) => (
                          <TableRow key={demande.id}>
                            <TableCell className="font-medium">{demande.numero}</TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{demande.titre}</div>
                                {demande.description && (
                                  <div className="text-xs text-gray-500 truncate max-w-xs">
                                    {demande.description}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{getEquipementName(demande.equipementId)}</TableCell>
                            <TableCell>{getSiteName(demande.siteId)}</TableCell>
                            <TableCell>{getPrioriteBadge(demande.priorite)}</TableCell>
                            <TableCell>{getStatutBadge(demande.statut)}</TableCell>
                            <TableCell>
                              {new Date(demande.dateDemande).toLocaleDateString("fr-FR")}
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm" onClick={() => setLocation(`/demandes/${demande.id}`)}>Détails</Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <p>Aucune demande trouvée</p>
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

