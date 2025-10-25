import { useState, useMemo } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { BarChart3, TrendingUp, Calendar, DollarSign } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Rapports() {
  const [periode, setPeriode] = useState("30");
  const { data: stats } = trpc.statistiques.generales.useQuery();
  const { data: ordres } = trpc.ordresTravail.getAll.useQuery();
  const { data: equipements } = trpc.equipements.getAll.useQuery();

  // Calculer les KPI
  const kpiData = useMemo(() => {
    if (!ordres || !equipements) return null;

    const now = new Date();
    const periodeJours = parseInt(periode);
    const dateDebut = new Date(now.getTime() - periodeJours * 24 * 60 * 60 * 1000);

    const ordresPeriode = ordres.filter((o) => {
      const dateCreation = new Date(o.createdAt);
      return dateCreation >= dateDebut;
    });

    const ordresTermines = ordresPeriode.filter((o) => o.statut === "termine");
    const ordresCorrectives = ordresPeriode.filter((o) => o.type === "corrective");
    const ordresPreventives = ordresPeriode.filter((o) => o.type === "preventive");
    const ordresPredictives = ordresPeriode.filter((o) => o.type === "predictive");

    const coutTotal = ordresTermines.reduce((sum, o) => sum + (o.coutReel || 0), 0);
    const dureeTotal = ordresTermines.reduce((sum, o) => sum + (o.dureeReelle || 0), 0);

    const tauxPreventif =
      ordresPeriode.length > 0
        ? ((ordresPreventives.length + ordresPredictives.length) / ordresPeriode.length) * 100
        : 0;

    const mtbf = equipements.length > 0 ? (periodeJours * 24) / ordresCorrectives.length || 0 : 0;
    const mttr = ordresCorrectives.length > 0 ? dureeTotal / ordresCorrectives.length / 60 : 0;

    return {
      nombreOT: ordresPeriode.length,
      nombreCorrectives: ordresCorrectives.length,
      nombrePreventives: ordresPreventives.length,
      nombrePredictives: ordresPredictives.length,
      tauxPreventif: tauxPreventif.toFixed(1),
      coutTotal,
      coutMoyen: ordresTermines.length > 0 ? coutTotal / ordresTermines.length : 0,
      dureeMoyenne: ordresTermines.length > 0 ? dureeTotal / ordresTermines.length : 0,
      mtbf: mtbf.toFixed(1),
      mttr: mttr.toFixed(1),
      tauxDisponibilite: equipements
        ? ((equipements.filter((e) => e.statut === "operationnel").length / equipements.length) * 100).toFixed(1)
        : 0,
    };
  }, [ordres, equipements, periode]);

  // Données pour les graphiques
  const maintenanceParType = useMemo(() => {
    if (!ordres) return [];
    const types = ["corrective", "preventive", "predictive", "ameliorative", "reglementaire"];
    return types.map((type) => ({
      type: type.charAt(0).toUpperCase() + type.slice(1),
      count: ordres.filter((o) => o.type === type).length,
    }));
  }, [ordres]);

  const equipementsParStatut = useMemo(() => {
    if (!equipements) return [];
    const statuts = ["operationnel", "en_panne", "en_maintenance", "hors_service"];
    return statuts.map((statut) => ({
      statut: statut.replace("_", " ").charAt(0).toUpperCase() + statut.slice(1).replace("_", " "),
      count: equipements.filter((e) => e.statut === statut).length,
    }));
  }, [equipements]);

  const coutParMois = useMemo(() => {
    if (!ordres) return [];
    const mois = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];
    const coutsMois = new Array(12).fill(0);

    ordres.forEach((ordre) => {
      if (ordre.coutReel && ordre.dateFin) {
        const moisIndex = new Date(ordre.dateFin).getMonth();
        coutsMois[moisIndex] += ordre.coutReel;
      }
    });

    return mois.map((nom, index) => ({
      mois: nom,
      cout: coutsMois[index],
    }));
  }, [ordres]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Rapports & KPI</h1>
            <p className="text-gray-600 mt-1">Tableaux de bord et indicateurs de performance</p>
          </div>
          <Select value={periode} onValueChange={setPeriode}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sélectionner période" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 derniers jours</SelectItem>
              <SelectItem value="30">30 derniers jours</SelectItem>
              <SelectItem value="90">90 derniers jours</SelectItem>
              <SelectItem value="365">12 derniers mois</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="kpi" className="space-y-6">
          <TabsList>
            <TabsTrigger value="kpi">KPI Principaux</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            <TabsTrigger value="couts">Coûts</TabsTrigger>
            <TabsTrigger value="equipements">Équipements</TabsTrigger>
          </TabsList>

          {/* KPI Principaux */}
          <TabsContent value="kpi" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Taux de préventif</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">{kpiData?.tauxPreventif || 0}%</div>
                  <p className="text-xs text-gray-500 mt-1">Objectif: 70%</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">MTBF (heures)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">{kpiData?.mtbf || 0}h</div>
                  <p className="text-xs text-gray-500 mt-1">Temps moyen entre pannes</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">MTTR (heures)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-orange-600">{kpiData?.mttr || 0}h</div>
                  <p className="text-xs text-gray-500 mt-1">Temps moyen de réparation</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Disponibilité</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">{kpiData?.tauxDisponibilite || 0}%</div>
                  <p className="text-xs text-gray-500 mt-1">Taux de disponibilité</p>
                </CardContent>
              </Card>
            </div>

            {/* Graphiques KPI */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Maintenance par type</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {maintenanceParType.map((item, index) => {
                      const colors = ["bg-red-500", "bg-blue-500", "bg-purple-500", "bg-green-500", "bg-orange-500"];
                      const total = maintenanceParType.reduce((sum, i) => sum + i.count, 0);
                      const percentage = total > 0 ? (item.count / total) * 100 : 0;
                      return (
                        <div key={index}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium">{item.type}</span>
                            <span className="text-sm text-gray-600">
                              {item.count} ({percentage.toFixed(0)}%)
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`${colors[index]} h-2 rounded-full transition-all`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Équipements par statut</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {equipementsParStatut.map((item, index) => {
                      const colors = ["bg-green-500", "bg-red-500", "bg-orange-500", "bg-gray-500"];
                      const total = equipementsParStatut.reduce((sum, i) => sum + i.count, 0);
                      const percentage = total > 0 ? (item.count / total) * 100 : 0;
                      return (
                        <div key={index}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium">{item.statut}</span>
                            <span className="text-sm text-gray-600">
                              {item.count} ({percentage.toFixed(0)}%)
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`${colors[index]} h-2 rounded-full transition-all`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Maintenance */}
          <TabsContent value="maintenance" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Total OT</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{kpiData?.nombreOT || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Correctives</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-600">{kpiData?.nombreCorrectives || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Préventives</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">{kpiData?.nombrePreventives || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Prédictives</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">{kpiData?.nombrePredictives || 0}</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Répartition des interventions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-end justify-around gap-4">
                  {maintenanceParType.map((item, index) => {
                    const colors = ["bg-red-500", "bg-blue-500", "bg-purple-500", "bg-green-500", "bg-orange-500"];
                    const maxCount = Math.max(...maintenanceParType.map((i) => i.count));
                    const height = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center gap-2">
                        <div className="text-sm font-medium">{item.count}</div>
                        <div
                          className={`w-full ${colors[index]} rounded-t transition-all`}
                          style={{ height: `${height}%`, minHeight: item.count > 0 ? "20px" : "0" }}
                        ></div>
                        <div className="text-xs text-gray-600 text-center">{item.type}</div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Coûts */}
          <TabsContent value="couts" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Coût total
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{kpiData?.coutTotal.toLocaleString() || 0} €</div>
                  <p className="text-xs text-gray-500 mt-1">Sur la période</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Coût moyen OT</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{kpiData?.coutMoyen.toFixed(0) || 0} €</div>
                  <p className="text-xs text-gray-500 mt-1">Par ordre de travail</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Durée moyenne</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{(kpiData?.dureeMoyenne || 0).toFixed(0)} min</div>
                  <p className="text-xs text-gray-500 mt-1">Par intervention</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Évolution des coûts mensuels</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-end justify-around gap-2">
                  {coutParMois.map((item, index) => {
                    const maxCout = Math.max(...coutParMois.map((i) => i.cout));
                    const height = maxCout > 0 ? (item.cout / maxCout) * 100 : 0;
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center gap-2">
                        <div className="text-xs font-medium">{item.cout > 0 ? `${(item.cout / 1000).toFixed(1)}k` : ""}</div>
                        <div
                          className="w-full bg-blue-500 rounded-t transition-all"
                          style={{ height: `${height}%`, minHeight: item.cout > 0 ? "10px" : "0" }}
                        ></div>
                        <div className="text-xs text-gray-600">{item.mois}</div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Équipements */}
          <TabsContent value="equipements" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Total</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats?.totalEquipements || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Opérationnels</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">{stats?.equipementsOperationnels || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">En panne</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-600">{stats?.equipementsEnPanne || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Disponibilité</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">{kpiData?.tauxDisponibilite || 0}%</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Distribution des équipements par statut</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {equipementsParStatut.map((item, index) => {
                    const colors = ["bg-green-500", "bg-red-500", "bg-orange-500", "bg-gray-500"];
                    const textColors = ["text-green-600", "text-red-600", "text-orange-600", "text-gray-600"];
                    const total = equipementsParStatut.reduce((sum, i) => sum + i.count, 0);
                    const percentage = total > 0 ? (item.count / total) * 100 : 0;
                    return (
                      <div key={index} className="flex items-center gap-4">
                        <div className="w-32 text-sm font-medium">{item.statut}</div>
                        <div className="flex-1">
                          <div className="w-full bg-gray-200 rounded-full h-8 relative">
                            <div
                              className={`${colors[index]} h-8 rounded-full transition-all flex items-center justify-end pr-3`}
                              style={{ width: `${percentage}%`, minWidth: item.count > 0 ? "60px" : "0" }}
                            >
                              <span className="text-white text-sm font-medium">{percentage.toFixed(0)}%</span>
                            </div>
                          </div>
                        </div>
                        <div className={`w-16 text-right text-lg font-bold ${textColors[index]}`}>{item.count}</div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

