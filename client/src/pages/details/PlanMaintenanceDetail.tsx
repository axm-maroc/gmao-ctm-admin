import { useParams, useLocation } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Calendar, Clock, Wrench, FileText } from "lucide-react";
import { OrdreTravailForm } from "@/components/forms/OrdreTravailForm";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function PlanMaintenanceDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const planId = parseInt(id || "0");

  const { data: plan, isLoading } = trpc.plansMaintenance.getById.useQuery({ id: planId });
  const { data: equipements } = trpc.equipements.getAll.useQuery();
  const { data: ordresTravail } = trpc.ordresTravail.getAll.useQuery();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Chargement...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!plan) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-64">
          <div className="text-gray-500 mb-4">Plan de maintenance non trouvé</div>
          <Button onClick={() => setLocation("/maintenance-preventive")}>
            Retour aux plans
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  // Filtrer les OT liés à ce plan (à implémenter avec une relation dans le schéma)
  const otLies: any[] = [];

  const getTypeBadge = (type: string) => {
    const colors = {
      calendaire: "bg-blue-100 text-blue-800",
      compteur: "bg-purple-100 text-purple-800",
    };
    return (
      <Badge className={colors[type as keyof typeof colors] || "bg-gray-100 text-gray-800"}>
        {type}
      </Badge>
    );
  };

  const getStatutBadge = (actif: boolean) => {
    return actif ? (
      <Badge className="bg-green-100 text-green-800">Actif</Badge>
    ) : (
      <Badge className="bg-gray-100 text-gray-800">Inactif</Badge>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/maintenance-preventive")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{plan.nom}</h1>
              <p className="text-gray-500">{plan.code}</p>
            </div>
          </div>
          <div className="flex gap-2">
            {getStatutBadge(plan.actif)}
            {getTypeBadge(plan.type)}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Fréquence
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">
                {plan.frequence} {plan.uniteFrequence}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Durée estimée
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">
                {plan.dureeEstimee ? `${plan.dureeEstimee} min` : "Non définie"}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Wrench className="h-4 w-4" />
                OT générés
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">{otLies.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Prochaine date
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm font-bold">
                {plan.prochaineDatePrevue
                  ? new Date(plan.prochaineDatePrevue).toLocaleDateString("fr-FR")
                  : "Non planifiée"}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Informations détaillées */}
        <Card>
          <CardHeader>
            <CardTitle>Informations du plan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-medium text-gray-500">Code</div>
                <div className="text-base">{plan.code}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Nom</div>
                <div className="text-base">{plan.nom}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Type</div>
                <div className="text-base">{getTypeBadge(plan.type)}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Catégorie ID</div>
                <div className="text-base">{plan.categorieId || "Toutes catégories"}</div>
              </div>
              <div className="col-span-2">
                <div className="text-sm font-medium text-gray-500">Description</div>
                <div className="text-base">{plan.description || "Aucune description"}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions rapides */}
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <OrdreTravailForm
                defaultValues={{
                  titre: `${plan.nom}`,
                  description: plan.description || "",
                  type: "preventive",
                  priorite: "normale",
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Historique des OT générés */}
        <Card>
          <CardHeader>
            <CardTitle>Ordres de travail générés ({otLies.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {otLies.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Numéro</TableHead>
                    <TableHead>Titre</TableHead>
                    <TableHead>Date création</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {otLies.map((ot) => (
                    <TableRow key={ot.id}>
                      <TableCell className="font-medium">{ot.numero}</TableCell>
                      <TableCell>{ot.titre}</TableCell>
                      <TableCell>
                        {new Date(ot.createdAt).toLocaleDateString("fr-FR")}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            ot.statut === "termine"
                              ? "bg-green-100 text-green-800"
                              : ot.statut === "en_cours"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-gray-100 text-gray-800"
                          }
                        >
                          {ot.statut}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setLocation(`/ordres-travail/${ot.id}`)}
                        >
                          Détails
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Aucun ordre de travail généré pour ce plan
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

