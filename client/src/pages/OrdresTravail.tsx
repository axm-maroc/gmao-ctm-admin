import { useLocation } from "wouter";
import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { OrdreTravailForm } from "@/components/forms/OrdreTravailForm";
import { Plus, Wrench, Calendar, Clock, CheckCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function OrdresTravail() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("tous");
  const { data: ordres, isLoading } = trpc.ordresTravail.getAll.useQuery();
  const { data: equipements } = trpc.equipements.getAll.useQuery();
  const { data: techniciens } = trpc.users.getTechniciens.useQuery();

  const getStatutBadge = (statut: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      planifie: "secondary",
      en_attente: "outline",
      en_cours: "default",
      suspendu: "destructive",
      termine: "default",
      annule: "destructive",
    };
    const colors: Record<string, string> = {
      planifie: "bg-blue-100 text-blue-800",
      en_attente: "bg-yellow-100 text-yellow-800",
      en_cours: "bg-green-100 text-green-800",
      suspendu: "bg-orange-100 text-orange-800",
      termine: "bg-gray-100 text-gray-800",
      annule: "bg-red-100 text-red-800",
    };
    return (
      <Badge className={colors[statut] || colors.planifie}>
        {statut.replace("_", " ")}
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      corrective: "bg-red-100 text-red-800",
      preventive: "bg-blue-100 text-blue-800",
      predictive: "bg-purple-100 text-purple-800",
      ameliorative: "bg-green-100 text-green-800",
      reglementaire: "bg-orange-100 text-orange-800",
    };
    return (
      <Badge className={colors[type] || colors.preventive}>
        {type}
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
    return (
      <Badge className={colors[priorite] || colors.normale}>
        {priorite}
      </Badge>
    );
  };

  const getEquipementName = (equipementId: number | null) => {
    if (!equipementId) return "-";
    return equipements?.find((e) => e.id === equipementId)?.nom || "-";
  };

  const getTechnicienName = (technicienId: number | null) => {
    if (!technicienId) return "Non assigné";
    return techniciens?.find((t) => t.id === technicienId)?.name || "Non assigné";
  };

  const filteredOrdres = ordres?.filter((ordre) => {
    if (activeTab === "tous") return true;
    if (activeTab === "en_cours") return ordre.statut === "en_cours";
    if (activeTab === "planifie") return ordre.statut === "planifie";
    if (activeTab === "termine") return ordre.statut === "termine";
    return true;
  });

  const stats = {
    total: ordres?.length || 0,
    enCours: ordres?.filter((o) => o.statut === "en_cours").length || 0,
    planifies: ordres?.filter((o) => o.statut === "planifie").length || 0,
    termines: ordres?.filter((o) => o.statut === "termine").length || 0,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Ordres de travail</h1>
            <p className="text-gray-600 mt-1">Gestion des interventions de maintenance</p>
          </div>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Nouvel ordre de travail
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Wrench className="h-4 w-4" />
                Total OT
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                En cours
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.enCours}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Planifiés
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.planifies}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Terminés
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{stats.termines}</div>
            </CardContent>
          </Card>
        </div>

        {/* Orders Table */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des ordres de travail</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="tous">Tous ({stats.total})</TabsTrigger>
                <TabsTrigger value="en_cours">En cours ({stats.enCours})</TabsTrigger>
                <TabsTrigger value="planifie">Planifiés ({stats.planifies})</TabsTrigger>
                <TabsTrigger value="termine">Terminés ({stats.termines})</TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab}>
                {isLoading ? (
                  <div className="text-center py-8">Chargement...</div>
                ) : filteredOrdres && filteredOrdres.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Numéro</TableHead>
                          <TableHead>Titre</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Équipement</TableHead>
                          <TableHead>Technicien</TableHead>
                          <TableHead>Priorité</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead>Date planifiée</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredOrdres.map((ordre) => (
                          <TableRow key={ordre.id}>
                            <TableCell className="font-medium">{ordre.numero}</TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{ordre.titre}</div>
                                {ordre.description && (
                                  <div className="text-xs text-gray-500 truncate max-w-xs">
                                    {ordre.description}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{getTypeBadge(ordre.type)}</TableCell>
                            <TableCell>{getEquipementName(ordre.equipementId)}</TableCell>
                            <TableCell>{getTechnicienName(ordre.technicienId)}</TableCell>
                            <TableCell>{getPrioriteBadge(ordre.priorite)}</TableCell>
                            <TableCell>{getStatutBadge(ordre.statut)}</TableCell>
                            <TableCell>
                              {ordre.datePlanifiee
                                ? new Date(ordre.datePlanifiee).toLocaleDateString("fr-FR")
                                : "-"}
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm" onClick={() => setLocation(`/ordres-travail/${ordre.id}`)}>Détails</Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <p>Aucun ordre de travail trouvé</p>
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

