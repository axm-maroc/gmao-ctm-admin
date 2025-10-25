import { useMemo } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown, Activity, DollarSign, Clock, Wrench } from "lucide-react";

export default function RapportsEnriched() {
  const { data: equipements } = trpc.equipements.getAll.useQuery();
  const { data: ordres } = trpc.ordresTravail.getAll.useQuery();
  const { data: demandes } = trpc.demandes.getAll.useQuery();
  const { data: pieces } = trpc.pieces.getAll.useQuery();

  // Calculs des KPI
  const kpis = useMemo(() => {
    if (!equipements || !ordres) return null;

    const equipementsOperationnels = equipements.filter((e) => e.statut === "operationnel").length;
    const tauxDisponibilite = ((equipementsOperationnels / equipements.length) * 100).toFixed(1);

    const ordresTermines = ordres.filter((o) => o.statut === "termine");
    const coutTotal = ordresTermines.reduce((sum, o) => sum + (o.coutReel || 0), 0);
    const coutMoyen = equipements.length > 0 ? (coutTotal / equipements.length).toFixed(0) : 0;

    const dureesMoyennes = ordresTermines
      .filter((o) => o.dureeReelle)
      .map((o) => o.dureeReelle!);
    const mttr = dureesMoyennes.length > 0
      ? (dureesMoyennes.reduce((a, b) => a + b, 0) / dureesMoyennes.length / 60).toFixed(1)
      : 0;

    const preventifs = ordres.filter((o) => o.type === "preventive").length;
    const tauxPreventif = ordres.length > 0 ? ((preventifs / ordres.length) * 100).toFixed(1) : 0;

    return {
      tauxDisponibilite,
      coutMoyen,
      mttr,
      tauxPreventif,
      coutTotal,
      nbOrdres: ordres.length,
    };
  }, [equipements, ordres]);

  // Données pour le graphique des types de maintenance
  const maintenanceParType = useMemo(() => {
    if (!ordres) return [];
    const types: Record<string, number> = {};
    ordres.forEach((o) => {
      types[o.type] = (types[o.type] || 0) + 1;
    });
    return Object.entries(types).map(([type, count]) => ({
      name: type === "preventive" ? "Préventive" : type === "corrective" ? "Corrective" : type === "predictive" ? "Prédictive" : "Autre",
      value: count,
    }));
  }, [ordres]);

  // Données pour le graphique des coûts par équipement
  const coutsParEquipement = useMemo(() => {
    if (!equipements || !ordres) return [];
    return equipements.map((eq) => {
      const ordresEq = ordres.filter((o) => o.equipementId === eq.id && o.statut === "termine");
      const cout = ordresEq.reduce((sum, o) => sum + (o.coutReel || 0), 0);
      return {
        nom: eq.code,
        cout: cout,
      };
    }).sort((a, b) => b.cout - a.cout);
  }, [equipements, ordres]);

  // Données pour le graphique de statut des équipements
  const equipementsParStatut = useMemo(() => {
    if (!equipements) return [];
    const statuts: Record<string, number> = {};
    equipements.forEach((e) => {
      statuts[e.statut] = (statuts[e.statut] || 0) + 1;
    });
    return Object.entries(statuts).map(([statut, count]) => ({
      name: statut === "operationnel" ? "Opérationnel" : statut === "en_maintenance" ? "En maintenance" : statut === "en_panne" ? "En panne" : "Hors service",
      value: count,
    }));
  }, [equipements]);

  // Données pour le graphique des demandes par priorité
  const demandesParPriorite = useMemo(() => {
    if (!demandes) return [];
    const priorites: Record<string, number> = {};
    demandes.forEach((d: any) => {
      priorites[d.priorite] = (priorites[d.priorite] || 0) + 1;
    });
    return Object.entries(priorites).map(([priorite, count]) => ({
      name: priorite === "urgente" ? "Urgente" : priorite === "haute" ? "Haute" : priorite === "normale" ? "Normale" : "Basse",
      value: count,
    }));
  }, [demandes]);

  // Données pour le graphique du stock
  const stockParCategorie = useMemo(() => {
    if (!pieces) return [];
    const categories: Record<string, { valeur: number; count: number }> = {};
    pieces.forEach((p) => {
      const catId = p.categorieId || 0;
      const catName = `Catégorie ${catId}`;
      if (!categories[catName]) {
        categories[catName] = { valeur: 0, count: 0 };
      }
      categories[catName].valeur += (p.stockActuel || 0) * (p.prixUnitaire || 0);
      categories[catName].count += (p.stockActuel || 0);
    });
    return Object.entries(categories).map(([name, data]) => ({
      name,
      valeur: Math.round(data.valeur),
      quantite: data.count,
    }));
  }, [pieces]);

  const COLORS = {
    blue: "#3b82f6",
    green: "#10b981",
    yellow: "#f59e0b",
    red: "#ef4444",
    purple: "#8b5cf6",
    indigo: "#6366f1",
    pink: "#ec4899",
    teal: "#14b8a6",
  };

  const PIE_COLORS = [COLORS.blue, COLORS.green, COLORS.yellow, COLORS.red, COLORS.purple, COLORS.indigo];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rapports et KPI - CTM</h1>
          <p className="text-gray-600 mt-1">Tableaux de bord analytiques et indicateurs de performance</p>
        </div>

        {/* KPI Cards */}
        {kpis && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Taux de disponibilité
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{kpis.tauxDisponibilite}%</div>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  Objectif: 95%
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Coût moyen / autocar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">{kpis.coutMoyen} MAD</div>
                <p className="text-xs text-gray-500 mt-1">Total: {kpis.coutTotal.toLocaleString()} MAD</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  MTTR (Temps moyen réparation)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">{kpis.mttr}h</div>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <TrendingDown className="h-3 w-3" />
                  Objectif: &lt; 4h
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  Taux maintenance préventive
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">{kpis.tauxPreventif}%</div>
                <p className="text-xs text-gray-500 mt-1">Sur {kpis.nbOrdres} OT</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Graphiques - Ligne 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Types de maintenance */}
          <Card>
            <CardHeader>
              <CardTitle>Répartition par type de maintenance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={maintenanceParType}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {maintenanceParType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Statut des équipements */}
          <Card>
            <CardHeader>
              <CardTitle>Statut des autocars</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={equipementsParStatut}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {equipementsParStatut.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Graphiques - Ligne 2 */}
        <div className="grid grid-cols-1 gap-6">
          {/* Coûts par équipement */}
          <Card>
            <CardHeader>
              <CardTitle>Coûts de maintenance par autocar (MAD)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={coutsParEquipement}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="nom" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="cout" fill={COLORS.blue} name="Coût total (MAD)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Graphiques - Ligne 3 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Demandes par priorité */}
          <Card>
            <CardHeader>
              <CardTitle>Demandes d'intervention par priorité</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={demandesParPriorite}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill={COLORS.red} name="Nombre de demandes" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Valorisation stock */}
          <Card>
            <CardHeader>
              <CardTitle>Valorisation du stock par catégorie (MAD)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stockParCategorie}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="valeur" fill={COLORS.green} name="Valeur (MAD)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Tableau récapitulatif */}
        <Card>
          <CardHeader>
            <CardTitle>Synthèse des performances</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Indicateur</th>
                    <th className="text-left py-3 px-4">Valeur actuelle</th>
                    <th className="text-left py-3 px-4">Objectif</th>
                    <th className="text-left py-3 px-4">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-3 px-4 font-medium">Taux de disponibilité</td>
                    <td className="py-3 px-4">{kpis?.tauxDisponibilite || 0}%</td>
                    <td className="py-3 px-4">95%</td>
                    <td className="py-3 px-4">
                      {parseFloat(kpis?.tauxDisponibilite || "0") >= 95 ? (
                        <span className="text-green-600 font-semibold">✓ Atteint</span>
                      ) : (
                        <span className="text-orange-600 font-semibold">⚠ En cours</span>
                      )}
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-4 font-medium">MTTR (Mean Time To Repair)</td>
                    <td className="py-3 px-4">{kpis?.mttr || 0}h</td>
                    <td className="py-3 px-4">&lt; 4h</td>
                    <td className="py-3 px-4">
                      {parseFloat(String(kpis?.mttr || "0")) < 4 ? (
                        <span className="text-green-600 font-semibold">✓ Atteint</span>
                      ) : (
                        <span className="text-red-600 font-semibold">✗ Non atteint</span>
                      )}
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-4 font-medium">Taux maintenance préventive</td>
                    <td className="py-3 px-4">{kpis?.tauxPreventif || 0}%</td>
                    <td className="py-3 px-4">70%</td>
                    <td className="py-3 px-4">
                      {parseFloat(String(kpis?.tauxPreventif || "0")) >= 70 ? (
                        <span className="text-green-600 font-semibold">✓ Atteint</span>
                      ) : (
                        <span className="text-orange-600 font-semibold">⚠ En cours</span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Coût moyen par autocar</td>
                    <td className="py-3 px-4">{kpis?.coutMoyen || 0} MAD</td>
                    <td className="py-3 px-4">Suivi</td>
                    <td className="py-3 px-4">
                      <span className="text-blue-600 font-semibold">ℹ Monitoring</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

