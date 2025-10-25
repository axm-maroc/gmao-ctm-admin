import { useParams, useLocation } from "wouter";
import { useState, useMemo } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Wrench, FileText, Calendar, AlertCircle, MapPin } from "lucide-react";
import { DemandeForm } from "@/components/forms/DemandeForm";
import { OrdreTravailForm } from "@/components/forms/OrdreTravailForm";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function EquipementDetail() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const equipementId = parseInt(params.id || "0");

  const { data: equipement, isLoading } = trpc.equipements.getById.useQuery({ id: equipementId });
  const { data: ordresTravail } = trpc.ordresTravail.getAll.useQuery();
  const { data: demandes } = trpc.demandes.getAll.useQuery();
  const { data: site } = trpc.sites.getById.useQuery(
    { id: equipement?.siteId || 0 },
    { enabled: !!equipement?.siteId }
  );

  if (isLoading) return <DashboardLayout><div className="p-6">Chargement...</div></DashboardLayout>;
  if (!equipement) return <DashboardLayout><div className="p-6">Équipement non trouvé</div></DashboardLayout>;

  const ordresEquipement = ordresTravail?.filter(ot => ot.equipementId === equipementId) || [];
  const demandesEquipement = demandes?.filter(d => d.equipementId === equipementId) || [];

  const getStatutColor = (statut: string) => {
    const colors: Record<string, string> = {
      operationnel: "bg-green-100 text-green-800",
      en_panne: "bg-red-100 text-red-800",
      en_maintenance: "bg-yellow-100 text-yellow-800",
      hors_service: "bg-gray-100 text-gray-800",
    };
    return colors[statut] || colors.operationnel;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/equipements")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{equipement.nom}</h1>
              <p className="text-gray-600 mt-1">{equipement.numeroSerie}</p>
            </div>
          </div>
          <Badge className={getStatutColor(equipement.statut || "operationnel")}>
            {equipement.statut?.replace("_", " ") || "opérationnel"}
          </Badge>
        </div>

        {/* Actions rapides */}
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <DemandeForm equipementId={equipement.id} siteId={equipement.siteId} />
              <OrdreTravailForm equipementId={equipement.id} defaultValues={{ equipementId: equipement.id, siteId: equipement.siteId }} />
              <Button variant="outline" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Planifier maintenance
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Informations générales */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations techniques</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">Code:</span>
                <span className="font-medium">{equipement.code}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">Fabricant:</span>
                <span className="font-medium">{equipement.fabricant || "-"}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">Modèle:</span>
                <span className="font-medium">{equipement.modele || "-"}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">Numéro de série:</span>
                <span className="font-medium">{equipement.numeroSerie}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">Date mise en service:</span>
                <span className="font-medium">
                  {equipement.dateMiseEnService ? new Date(equipement.dateMiseEnService).toLocaleDateString("fr-FR") : "-"}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Localisation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span className="font-medium">{site?.nom || "Non assigné"}</span>
              </div>
              {site?.adresse && (
                <p className="text-sm text-gray-600">{site.adresse}</p>
              )}
              {equipement.latitude && equipement.longitude && (
                <div className="text-sm text-gray-600">
                  GPS: {equipement.latitude}, {equipement.longitude}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

         {/* Graphique historique des pannes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Historique des pannes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              // Filtrer uniquement les OT correctifs (pannes)
              const pannes = ordresEquipement.filter(ot => ot.type === "corrective");
              
              if (pannes.length === 0) {
                return <p className="text-gray-500 text-center py-8">Aucune panne enregistrée</p>;
              }

              // Préparer les données pour le graphique temporel
              const pannesParMois = pannes.reduce((acc: any, panne) => {
                const date = new Date(panne.createdAt);
                const mois = `${date.getMonth() + 1}/${date.getFullYear()}`;
                acc[mois] = (acc[mois] || 0) + 1;
                return acc;
              }, {});

              const dataTemporelle = Object.entries(pannesParMois).map(([mois, count]) => ({
                mois,
                pannes: count,
              }));

              // Calculer MTBF et MTTR
              const totalPannes = pannes.length;
              const joursTotal = equipement.dateAcquisition 
                ? Math.floor((Date.now() - new Date(equipement.dateAcquisition).getTime()) / (1000 * 60 * 60 * 24))
                : 0;
              const mtbf = joursTotal > 0 && totalPannes > 0 ? Math.floor(joursTotal / totalPannes) : 0;

              return (
                <div className="space-y-6">
                  {/* KPI Pannes */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-red-50 p-4 rounded-lg">
                      <div className="text-sm text-red-600 font-medium">Total pannes</div>
                      <div className="text-2xl font-bold text-red-700">{totalPannes}</div>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-sm text-blue-600 font-medium">MTBF (jours)</div>
                      <div className="text-2xl font-bold text-blue-700">{mtbf || "N/A"}</div>
                      <div className="text-xs text-blue-600">Temps moyen entre pannes</div>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <div className="text-sm text-orange-600 font-medium">Dernière panne</div>
                      <div className="text-sm font-bold text-orange-700">
                        {new Date(pannes[pannes.length - 1].createdAt).toLocaleDateString("fr-FR")}
                      </div>
                    </div>
                  </div>

                  {/* Graphique temporel */}
                  <div>
                    <h4 className="text-sm font-medium mb-4">Évolution des pannes</h4>
                    <ResponsiveContainer width="100%" height={250}>
                      <LineChart data={dataTemporelle}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="mois" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="pannes" 
                          stroke="#ef4444" 
                          strokeWidth={2}
                          name="Nombre de pannes"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Tableau des pannes */}
                  <div>
                    <h4 className="text-sm font-medium mb-4">Détail des pannes</h4>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Numéro OT</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Coût</TableHead>
                          <TableHead>Statut</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pannes.slice(0, 5).map((panne) => (
                          <TableRow key={panne.id}>
                            <TableCell>
                              {new Date(panne.createdAt).toLocaleDateString("fr-FR")}
                            </TableCell>
                            <TableCell className="font-medium">{panne.numero}</TableCell>
                            <TableCell>{panne.description?.substring(0, 60)}...</TableCell>
                            <TableCell className="font-medium">
                              {panne.coutReel ? `${parseFloat(String(panne.coutReel)).toLocaleString('fr-FR')} MAD` : '-'}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{panne.statut}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {pannes.length > 5 && (
                      <p className="text-sm text-gray-500 text-center mt-2">
                        ... et {pannes.length - 5} autres pannes
                      </p>
                    )}
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>

        {/* Historique des interventions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              Historique des interventions ({ordresEquipement.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {ordresEquipement.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Aucune intervention enregistrée</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Numéro</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ordresEquipement.map((ot) => (
                    <TableRow key={ot.id}>
                      <TableCell className="font-medium">{ot.numero}</TableCell>
                      <TableCell>{ot.type}</TableCell>
                      <TableCell>{ot.description?.substring(0, 50)}...</TableCell>
                      <TableCell>
                        <Badge variant="outline">{ot.statut}</Badge>
                      </TableCell>
                      <TableCell>{new Date(ot.createdAt).toLocaleDateString("fr-FR")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Demandes d'intervention */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Demandes d'intervention ({demandesEquipement.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {demandesEquipement.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Aucune demande enregistrée</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Numéro</TableHead>
                    <TableHead>Titre</TableHead>
                    <TableHead>Priorité</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {demandesEquipement.map((demande) => (
                    <TableRow key={demande.id}>
                      <TableCell className="font-medium">{demande.numero}</TableCell>
                      <TableCell>{demande.titre}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{demande.priorite}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{demande.statut}</Badge>
                      </TableCell>
                      <TableCell>{new Date(demande.createdAt).toLocaleDateString("fr-FR")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

