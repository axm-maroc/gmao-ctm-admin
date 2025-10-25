import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { TrendingUp, Package, DollarSign, Layers } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

export default function ValorisationStock() {
  const { data: valorisation, isLoading } = trpc.valorisationStock.getTotal.useQuery();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p>Chargement...</p>
        </div>
      </DashboardLayout>
    );
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const dataParType = valorisation?.valorisationParType.map((item) => ({
    name: item.type.replace('_', ' '),
    value: item.valeur,
    quantite: item.quantite,
  })) || [];

  const dataParCategorie = valorisation?.valorisationParCategorie.map((item) => ({
    name: item.nom,
    value: item.valeur,
    quantite: item.quantite,
  })) || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Valorisation du stock</h1>
          <p className="text-gray-600 mt-1">Analyse financière et coût moyen pondéré</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                Valorisation totale
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {((valorisation?.valorisationTotale || 0) / 100).toLocaleString('fr-MA')} MAD
              </div>
              <p className="text-xs text-gray-500 mt-1">Coût moyen pondéré</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Package className="h-4 w-4" />
                Nombre de pièces
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {(valorisation?.nombrePieces || 0).toLocaleString('fr-FR')}
              </div>
              <p className="text-xs text-gray-500 mt-1">Unités en stock</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Layers className="h-4 w-4" />
                Références
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {valorisation?.nombreReferences || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Articles différents</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                Valeur moyenne
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {valorisation?.nombreReferences 
                  ? ((valorisation.valorisationTotale / valorisation.nombreReferences) / 100).toFixed(0)
                  : 0} MAD
              </div>
              <p className="text-xs text-gray-500 mt-1">Par référence</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Valorisation par type */}
          <Card>
            <CardHeader>
              <CardTitle>Valorisation par type</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dataParType}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {dataParType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${(value / 100).toLocaleString('fr-MA')} MAD`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Valorisation par catégorie */}
          <Card>
            <CardHeader>
              <CardTitle>Valorisation par catégorie</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dataParCategorie}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(value) => `${(value / 100000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number) => `${(value / 100).toLocaleString('fr-MA')} MAD`} />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Tableau détaillé */}
        <Card>
          <CardHeader>
            <CardTitle>Détail par type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Type</th>
                    <th className="text-right p-3">Quantité</th>
                    <th className="text-right p-3">Valorisation</th>
                    <th className="text-right p-3">% du total</th>
                  </tr>
                </thead>
                <tbody>
                  {dataParType.map((item, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium capitalize">{item.name}</td>
                      <td className="p-3 text-right">{item.quantite.toLocaleString('fr-FR')}</td>
                      <td className="p-3 text-right font-medium">
                        {(item.value / 100).toLocaleString('fr-MA')} MAD
                      </td>
                      <td className="p-3 text-right">
                        {((item.value / (valorisation?.valorisationTotale || 1)) * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-bold bg-gray-50">
                    <td className="p-3">Total</td>
                    <td className="p-3 text-right">{(valorisation?.nombrePieces || 0).toLocaleString('fr-FR')}</td>
                    <td className="p-3 text-right">
                      {((valorisation?.valorisationTotale || 0) / 100).toLocaleString('fr-MA')} MAD
                    </td>
                    <td className="p-3 text-right">100%</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

