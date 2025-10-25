import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Package,
  TrendingUp,
  Wrench,
  XCircle,
} from "lucide-react";
import { useMemo } from "react";
import { StockAlertsCard } from "@/components/StockAlertsCard";

export default function Home() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = trpc.statistiques.generales.useQuery();
  const { data: demandesEnAttente } = trpc.demandes.getByStatut.useQuery({ statut: "en_attente" });
  const { data: piecesStockFaible } = trpc.pieces.getStockFaible.useQuery();
  const { data: contratsExpirant } = trpc.contrats.getExpirantBientot.useQuery({ jours: 30 });

  const kpiCards = useMemo(() => {
    if (!stats) return [];
    
    return [
      {
        title: "Équipements",
        value: stats.totalEquipements,
        subtitle: `${stats.equipementsOperationnels} opérationnels`,
        icon: Activity,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
      },
      {
        title: "Équipements en panne",
        value: stats.equipementsEnPanne,
        subtitle: "Nécessite attention",
        icon: AlertTriangle,
        color: "text-red-600",
        bgColor: "bg-red-50",
      },
      {
        title: "Ordres de travail",
        value: stats.totalOT,
        subtitle: `${stats.otEnCours} en cours`,
        icon: Wrench,
        color: "text-orange-600",
        bgColor: "bg-orange-50",
      },
      {
        title: "OT terminés",
        value: stats.otTermines,
        subtitle: "Complétés avec succès",
        icon: CheckCircle2,
        color: "text-green-600",
        bgColor: "bg-green-50",
      },
      {
        title: "Demandes en attente",
        value: stats.demandesEnAttente,
        subtitle: `Sur ${stats.totalDemandes} total`,
        icon: Clock,
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
      },
      {
        title: "Stock faible",
        value: piecesStockFaible?.length || 0,
        subtitle: "Pièces à commander",
        icon: Package,
        color: "text-purple-600",
        bgColor: "bg-purple-50",
      },
    ];
  }, [stats, piecesStockFaible]);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tableau de bord GMAO - CTM</h1>
            <p className="text-gray-600 mt-1">Bienvenue, {user?.name || "Utilisateur"} - Compagnie de Transports au Maroc</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">
              {new Date().toLocaleDateString("fr-FR", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statsLoading ? (
            <>
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader className="pb-3">
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-8 bg-gray-200 rounded w-1/3 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </CardContent>
                </Card>
              ))}
            </>
          ) : (
            kpiCards.map((kpi, index) => {
              const Icon = kpi.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">{kpi.title}</CardTitle>
                    <div className={`p-2 rounded-lg ${kpi.bgColor}`}>
                      <Icon className={`h-5 w-5 ${kpi.color}`} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">{kpi.value}</div>
                    <p className="text-xs text-gray-500 mt-1">{kpi.subtitle}</p>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Alerts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Demandes en attente */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-yellow-600" />
                Demandes en attente ({demandesEnAttente?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {demandesEnAttente && demandesEnAttente.length > 0 ? (
                <div className="space-y-3">
                  {demandesEnAttente.slice(0, 5).map((demande) => (
                    <div
                      key={demande.id}
                      className="flex items-start justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-sm text-gray-900">{demande.titre}</p>
                        <p className="text-xs text-gray-600 mt-1">
                          {demande.numero} - Priorité: {demande.priorite}
                        </p>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(demande.dateDemande).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                  ))}
                  {demandesEnAttente.length > 5 && (
                    <p className="text-sm text-gray-500 text-center pt-2">
                      +{demandesEnAttente.length - 5} autres demandes
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-green-500" />
                  <p>Aucune demande en attente</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stock faible */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-purple-600" />
                Alertes stock ({piecesStockFaible?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {piecesStockFaible && piecesStockFaible.length > 0 ? (
                <div className="space-y-3">
                  {piecesStockFaible.slice(0, 5).map((piece) => (
                    <div
                      key={piece.id}
                      className="flex items-start justify-between p-3 bg-purple-50 rounded-lg border border-purple-200"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-sm text-gray-900">{piece.nom}</p>
                        <p className="text-xs text-gray-600 mt-1">
                          Code: {piece.code} - Stock: {piece.stockActuel} {piece.unite}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-purple-600">
                        Seuil: {piece.seuilAlerte}
                      </span>
                    </div>
                  ))}
                  {piecesStockFaible.length > 5 && (
                    <p className="text-sm text-gray-500 text-center pt-2">
                      +{piecesStockFaible.length - 5} autres pièces
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-green-500" />
                  <p>Stock suffisant pour toutes les pièces</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Contrats expirant */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
                Contrats expirant dans 30 jours ({contratsExpirant?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {contratsExpirant && contratsExpirant.length > 0 ? (
                <div className="space-y-3">
                  {contratsExpirant.slice(0, 5).map((contrat) => (
                    <div
                      key={contrat.id}
                      className="flex items-start justify-between p-3 bg-orange-50 rounded-lg border border-orange-200"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-sm text-gray-900">{contrat.nom}</p>
                        <p className="text-xs text-gray-600 mt-1">
                          {contrat.numero} - Type: {contrat.type}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-medium text-orange-600">
                          Expire le {new Date(contrat.dateFin).toLocaleDateString("fr-FR")}
                        </span>
                      </div>
                    </div>
                  ))}
                  {contratsExpirant.length > 5 && (
                    <p className="text-sm text-gray-500 text-center pt-2">
                      +{contratsExpirant.length - 5} autres contrats
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-green-500" />
                  <p>Aucun contrat n'expire prochainement</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <a
                href="/demandes"
                className="flex flex-col items-center gap-2 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <Clock className="h-8 w-8 text-blue-600" />
                <span className="text-sm font-medium text-gray-900">Nouvelle demande</span>
              </a>
              <a
                href="/ordres-travail"
                className="flex flex-col items-center gap-2 p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
              >
                <Wrench className="h-8 w-8 text-orange-600" />
                <span className="text-sm font-medium text-gray-900">Créer OT</span>
              </a>
              <a
                href="/equipements"
                className="flex flex-col items-center gap-2 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
              >
                <Activity className="h-8 w-8 text-green-600" />
                <span className="text-sm font-medium text-gray-900">Voir équipements</span>
              </a>
              <a
                href="/rapports"
                className="flex flex-col items-center gap-2 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
              >
                <TrendingUp className="h-8 w-8 text-purple-600" />
                <span className="text-sm font-medium text-gray-900">Rapports</span>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

