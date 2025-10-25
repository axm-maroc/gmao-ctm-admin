import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { PlanMaintenanceForm } from "@/components/forms/PlanMaintenanceForm";
import { Plus, Calendar, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function PlansMaintenancePage() {
  const [, setLocation] = useLocation();
  const { data: plans, isLoading } = trpc.plansMaintenance.getAll.useQuery();
  const { data: categories } = trpc.categoriesEquipement.getAll.useQuery();

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      calendaire: "bg-blue-100 text-blue-800",
      compteur: "bg-purple-100 text-purple-800",
      conditionnel: "bg-green-100 text-green-800",
    };
    return <Badge className={colors[type] || colors.calendaire}>{type}</Badge>;
  };

  const getStatutBadge = (actif: boolean) => {
    return actif ? (
      <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
        <CheckCircle className="h-3 w-3" />
        Actif
      </Badge>
    ) : (
      <Badge className="bg-gray-100 text-gray-800">Inactif</Badge>
    );
  };

  const getCategoryName = (categorieId: number | null) => {
    if (!categorieId) return "Toutes catégories";
    return categories?.find((c) => c.id === categorieId)?.nom || "-";
  };

  const getJoursRestants = (prochaineDatePrevue: Date | null) => {
    if (!prochaineDatePrevue) return null;
    const now = new Date();
    const prochaine = new Date(prochaineDatePrevue);
    const diff = Math.ceil((prochaine.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const stats = {
    total: plans?.length || 0,
    actifs: plans?.filter((p) => p.actif).length || 0,
    calendaires: plans?.filter((p) => p.type === "calendaire").length || 0,
    compteurs: plans?.filter((p) => p.type === "compteur").length || 0,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Maintenance préventive</h1>
            <p className="text-gray-600 mt-1">Plans de maintenance programmée</p>
          </div>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Nouveau plan
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Total plans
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
                Plans actifs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.actifs}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Calendaires</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.calendaires}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Sur compteur</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{stats.compteurs}</div>
            </CardContent>
          </Card>
        </div>

        {/* Plans Table */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des plans de maintenance</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Chargement...</div>
            ) : plans && plans.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Nom</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Fréquence</TableHead>
                      <TableHead>Durée estimée</TableHead>
                      <TableHead>Prochaine date</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {plans.map((plan) => {
                      const joursRestants = getJoursRestants(plan.prochaineDatePrevue);
                      let taches: string[] = [];
                      try {
                        taches = plan.tachesJson ? JSON.parse(plan.tachesJson) : [];
                      } catch (e) {
                        taches = [];
                      }
                      
                      return (
                        <TableRow key={plan.id}>
                          <TableCell className="font-medium">{plan.code}</TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{plan.nom}</div>
                              {plan.description && (
                                <div className="text-xs text-gray-500 truncate max-w-xs">
                                  {plan.description}
                                </div>
                              )}
                              {taches.length > 0 && (
                                <div className="text-xs text-blue-600 mt-1">
                                  {taches.length} tâche{taches.length > 1 ? "s" : ""}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{getTypeBadge(plan.type)}</TableCell>
                          <TableCell>{getCategoryName(plan.categorieId)}</TableCell>
                          <TableCell>
                            {plan.frequence} {plan.uniteFrequence}
                            {plan.type === "compteur" && plan.seuilCompteur && (
                              <div className="text-xs text-gray-500">
                                Seuil: {plan.seuilCompteur}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>{plan.dureeEstimee ? `${plan.dureeEstimee} min` : "-"}</TableCell>
                          <TableCell>
                            {plan.prochaineDatePrevue ? (
                              <div>
                                <div className="text-sm">
                                  {new Date(plan.prochaineDatePrevue).toLocaleDateString("fr-FR")}
                                </div>
                                {joursRestants !== null && (
                                  <div
                                    className={`text-xs ${
                                      joursRestants <= 7
                                        ? "text-red-600 font-medium"
                                        : joursRestants <= 30
                                        ? "text-orange-600"
                                        : "text-gray-500"
                                    }`}
                                  >
                                    {joursRestants <= 0 ? "En retard" : `Dans ${joursRestants} jours`}
                                  </div>
                                )}
                              </div>
                            ) : (
                              "-"
                            )}
                          </TableCell>
                          <TableCell>{getStatutBadge(plan.actif)}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm" onClick={() => setLocation(`/plans-maintenance/${plan.id}`)}>Détails</Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p>Aucun plan de maintenance trouvé</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Prochaines maintenances */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-600" />
              Prochaines maintenances (30 jours)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {plans && plans.filter((p) => {
              const jours = getJoursRestants(p.prochaineDatePrevue);
              return jours !== null && jours >= 0 && jours <= 30 && p.actif;
            }).length > 0 ? (
              <div className="space-y-3">
                {plans
                  .filter((p) => {
                    const jours = getJoursRestants(p.prochaineDatePrevue);
                    return jours !== null && jours >= 0 && jours <= 30 && p.actif;
                  })
                  .sort((a, b) => {
                    const joursA = getJoursRestants(a.prochaineDatePrevue) || 999;
                    const joursB = getJoursRestants(b.prochaineDatePrevue) || 999;
                    return joursA - joursB;
                  })
                  .slice(0, 5)
                  .map((plan) => {
                    const joursRestants = getJoursRestants(plan.prochaineDatePrevue);
                    return (
                      <div
                        key={plan.id}
                        className={`flex items-start justify-between p-3 rounded-lg border ${
                          joursRestants && joursRestants <= 7
                            ? "bg-red-50 border-red-200"
                            : "bg-orange-50 border-orange-200"
                        }`}
                      >
                        <div className="flex-1">
                          <p className="font-medium text-sm text-gray-900">{plan.nom}</p>
                          <p className="text-xs text-gray-600 mt-1">
                            {plan.code} - {getCategoryName(plan.categorieId)}
                          </p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`text-sm font-medium ${
                              joursRestants && joursRestants <= 7 ? "text-red-600" : "text-orange-600"
                            }`}
                          >
                            {joursRestants && joursRestants <= 0
                              ? "Aujourd'hui"
                              : `${joursRestants} jours`}
                          </span>
                          <p className="text-xs text-gray-500 mt-1">
                            {plan.prochaineDatePrevue &&
                              new Date(plan.prochaineDatePrevue).toLocaleDateString("fr-FR")}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                <p>Aucune maintenance prévue dans les 30 prochains jours</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

