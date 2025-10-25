import { useMemo } from "react";
import { useLocation } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { TrendingUp, AlertTriangle, Activity, Brain } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function MaintenancePredictive() {
  const [, setLocation] = useLocation();
  const { data: equipements } = trpc.equipements.getAll.useQuery();
  // const { data: historique } = trpc.historiqueMaintenance.getAll.useQuery();
  const { data: ordres } = trpc.ordresTravail.getAll.useQuery();

  // Analyse prédictive basée sur l'historique
  const predictions = useMemo(() => {
    if (!equipements || !ordres) return [];

    return equipements
      .filter((eq) => eq.statut === "operationnel" && eq.compteurValeur)
      .map((equipement) => {
        // Historique des pannes pour cet équipement
        const pannes = ordres.filter(
          (o) => o.equipementId === equipement.id && o.type === "corrective" && o.statut === "termine"
        );

        // Calcul du MTBF (Mean Time Between Failures)
        let mtbf = 0;
        if (pannes.length > 1) {
          const dates = pannes
            .map((p) => p.dateFin)
            .filter((d): d is Date => d !== null)
            .sort((a, b) => a.getTime() - b.getTime());

          if (dates.length > 1) {
            const intervals = [];
            for (let i = 1; i < dates.length; i++) {
              intervals.push((dates[i].getTime() - dates[i - 1].getTime()) / (1000 * 60 * 60 * 24));
            }
            mtbf = intervals.reduce((sum, val) => sum + val, 0) / intervals.length;
          }
        }

        // Prédiction basée sur le compteur et le MTBF
        const compteurActuel = equipement.compteurValeur || 0;
        const dernierePanne = pannes.length > 0 ? pannes[pannes.length - 1] : null;

        let risque = "faible";
        let joursEstimes = null;
        let recommandation = "Surveillance normale";

        if (mtbf > 0 && dernierePanne?.dateFin) {
          const joursDernierePanne = Math.floor(
            (new Date().getTime() - new Date(dernierePanne.dateFin).getTime()) / (1000 * 60 * 60 * 24)
          );
          const ratioMTBF = joursDernierePanne / mtbf;

          if (ratioMTBF >= 0.9) {
            risque = "critique";
            joursEstimes = Math.floor(mtbf - joursDernierePanne);
            recommandation = "Maintenance préventive urgente recommandée";
          } else if (ratioMTBF >= 0.7) {
            risque = "eleve";
            joursEstimes = Math.floor(mtbf - joursDernierePanne);
            recommandation = "Planifier une maintenance préventive";
          } else if (ratioMTBF >= 0.5) {
            risque = "moyen";
            joursEstimes = Math.floor(mtbf - joursDernierePanne);
            recommandation = "Surveillance renforcée";
          }
        } else if (pannes.length >= 3) {
          risque = "eleve";
          recommandation = "Historique de pannes fréquentes - Analyse approfondie requise";
        }

        return {
          equipement,
          nombrePannes: pannes.length,
          mtbf: Math.round(mtbf),
          risque,
          joursEstimes,
          recommandation,
          compteurActuel,
        };
      })
      // Afficher tous les équipements, pas seulement ceux avec des pannes
      // .filter((p) => p.risque !== "faible" || p.nombrePannes > 0)
      .sort((a, b) => {
        const risqueOrder: Record<string, number> = { critique: 0, eleve: 1, moyen: 2, faible: 3 };
        return risqueOrder[a.risque] - risqueOrder[b.risque];
      });
  }, [equipements, ordres]);

  const getRisqueBadge = (risque: string) => {
    const config: Record<string, { color: string; icon: any }> = {
      critique: { color: "bg-red-100 text-red-800", icon: AlertTriangle },
      eleve: { color: "bg-orange-100 text-orange-800", icon: TrendingUp },
      moyen: { color: "bg-yellow-100 text-yellow-800", icon: Activity },
      faible: { color: "bg-green-100 text-green-800", icon: Activity },
    };
    const { color, icon: Icon } = config[risque] || config.faible;
    return (
      <Badge className={`${color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {risque.charAt(0).toUpperCase() + risque.slice(1)}
      </Badge>
    );
  };

  const stats = {
    total: predictions.length,
    critique: predictions.filter((p) => p.risque === "critique").length,
    eleve: predictions.filter((p) => p.risque === "eleve").length,
    moyen: predictions.filter((p) => p.risque === "moyen").length,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Maintenance prédictive</h1>
            <p className="text-gray-600 mt-1">Analyse prédictive et recommandations basées sur l'IA</p>
          </div>
          <Button className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Lancer analyse complète
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Équipements surveillés
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Risque critique
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.critique}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Risque élevé</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.eleve}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Risque moyen</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.moyen}</div>
            </CardContent>
          </Card>
        </div>

        {/* Alertes critiques */}
        {stats.critique > 0 && (
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-800">
                <AlertTriangle className="h-5 w-5" />
                Alertes critiques - Action immédiate requise
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {predictions
                  .filter((p) => p.risque === "critique")
                  .map((prediction) => (
                    <div
                      key={prediction.equipement.id}
                      className="flex items-start justify-between p-4 bg-white rounded-lg border border-red-200"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{prediction.equipement.nom}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          Code: {prediction.equipement.code} - {prediction.nombrePannes} pannes historiques
                        </p>
                        <p className="text-sm text-red-600 font-medium mt-2">{prediction.recommandation}</p>
                      </div>
                      <div className="text-right">
                        {prediction.joursEstimes !== null && (
                          <div className="text-sm font-medium text-red-600">
                            Panne estimée dans {prediction.joursEstimes > 0 ? prediction.joursEstimes : 0} jours
                          </div>
                        )}
                        <div className="text-xs text-gray-500 mt-1">MTBF: {prediction.mtbf} jours</div>
                        <Button size="sm" className="mt-2">
                          Créer OT préventif
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tableau des prédictions */}
        <Card>
          <CardHeader>
            <CardTitle>Analyse prédictive des équipements</CardTitle>
          </CardHeader>
          <CardContent>
            {predictions.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Équipement</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Compteur actuel</TableHead>
                      <TableHead>Pannes historiques</TableHead>
                      <TableHead>MTBF (jours)</TableHead>
                      <TableHead>Risque</TableHead>
                      <TableHead>Panne estimée</TableHead>
                      <TableHead>Recommandation</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {predictions.map((prediction) => (
                      <TableRow key={prediction.equipement.id}>
                        <TableCell className="font-medium">{prediction.equipement.nom}</TableCell>
                        <TableCell>{prediction.equipement.code}</TableCell>
                        <TableCell>
                          {prediction.compteurActuel} {prediction.equipement.compteurUnite || ""}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{prediction.nombrePannes} pannes</Badge>
                        </TableCell>
                        <TableCell>{prediction.mtbf > 0 ? `${prediction.mtbf} jours` : "N/A"}</TableCell>
                        <TableCell>{getRisqueBadge(prediction.risque)}</TableCell>
                        <TableCell>
                          {prediction.joursEstimes !== null ? (
                            <span
                              className={`font-medium ${
                                prediction.joursEstimes <= 7
                                  ? "text-red-600"
                                  : prediction.joursEstimes <= 30
                                  ? "text-orange-600"
                                  : "text-gray-600"
                              }`}
                            >
                              {prediction.joursEstimes > 0 ? `${prediction.joursEstimes} jours` : "Imminent"}
                            </span>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm max-w-xs">{prediction.recommandation}</div>
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setLocation(`/equipements/${prediction.equipement.id}`)}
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
                <Brain className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p className="font-medium">Aucune prédiction disponible</p>
                <p className="text-sm mt-1">
                  L'analyse prédictive nécessite un historique de maintenance suffisant
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Informations sur l'analyse */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-600" />
              À propos de l'analyse prédictive
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm text-gray-600">
              <p>
                L'analyse prédictive utilise l'historique de maintenance pour identifier les équipements à risque
                de panne. Les prédictions sont basées sur plusieurs indicateurs clés :
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>MTBF (Mean Time Between Failures)</strong> : Temps moyen entre deux pannes successives
                </li>
                <li>
                  <strong>Fréquence des pannes</strong> : Nombre de pannes correctives dans l'historique
                </li>
                <li>
                  <strong>Temps depuis la dernière panne</strong> : Comparé au MTBF pour estimer le risque
                </li>
                <li>
                  <strong>Compteurs d'utilisation</strong> : Heures de fonctionnement, kilomètres, cycles
                </li>
              </ul>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <p className="text-blue-800 font-medium">💡 Conseil</p>
                <p className="text-blue-700 mt-1">
                  Pour améliorer la précision des prédictions, assurez-vous de maintenir un historique complet des
                  interventions et de mettre à jour régulièrement les compteurs des équipements.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

