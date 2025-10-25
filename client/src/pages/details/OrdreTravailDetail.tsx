import { useParams, useLocation } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Clock, DollarSign, User, Wrench, Package, AlertCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function OrdreTravailDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const otId = parseInt(id || "0");

  const { data: ot, isLoading } = trpc.ordresTravail.getById.useQuery({ id: otId });
  const { data: equipements } = trpc.equipements.getAll.useQuery();
  const { data: sites } = trpc.sites.getAll.useQuery();
  const { data: interventions } = trpc.interventions.getByOT.useQuery({ ordreTravailId: otId });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p>Chargement...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!ot) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p>Ordre de travail non trouvé</p>
        </div>
      </DashboardLayout>
    );
  }

  const equipement = equipements?.find((e) => e.id === ot.equipementId);
  const site = sites?.find((s) => s.id === ot.siteId);

  const getStatutBadge = (statut: string) => {
    const config: Record<string, { label: string; color: string }> = {
      planifie: { label: "Planifié", color: "bg-blue-100 text-blue-800" },
      en_cours: { label: "En cours", color: "bg-yellow-100 text-yellow-800" },
      termine: { label: "Terminé", color: "bg-green-100 text-green-800" },
      annule: { label: "Annulé", color: "bg-red-100 text-red-800" },
    };
    const { label, color } = config[statut] || config.planifie;
    return <Badge className={color}>{label}</Badge>;
  };

  const getPrioriteBadge = (priorite: string) => {
    const config: Record<string, { label: string; color: string }> = {
      basse: { label: "Basse", color: "bg-gray-100 text-gray-800" },
      normale: { label: "Normale", color: "bg-blue-100 text-blue-800" },
      haute: { label: "Haute", color: "bg-orange-100 text-orange-800" },
      urgente: { label: "Urgente", color: "bg-red-100 text-red-800" },
    };
    const { label, color } = config[priorite] || config.normale;
    return <Badge className={color}>{label}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    const config: Record<string, { label: string; color: string }> = {
      corrective: { label: "Corrective", color: "bg-red-100 text-red-800" },
      preventive: { label: "Préventive", color: "bg-blue-100 text-blue-800" },
      predictive: { label: "Prédictive", color: "bg-purple-100 text-purple-800" },
      reglementaire: { label: "Réglementaire", color: "bg-green-100 text-green-800" },
    };
    const { label, color } = config[type] || config.corrective;
    return <Badge className={color}>{label}</Badge>;
  };

  const coutMainOeuvre = interventions?.reduce((sum: number, i: any) => sum + (i.coutMainOeuvre || 0), 0) || 0;
  const coutPieces = interventions?.reduce((sum: number, i: any) => sum + (i.coutPieces || 0), 0) || 0;
  const coutTotal = coutMainOeuvre + coutPieces;
  const tempsTotal = interventions?.reduce((sum: number, i: any) => sum + (i.duree || 0), 0) || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => setLocation("/ordres-travail")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{ot.titre}</h1>
              <p className="text-gray-600 mt-1">OT-{ot.id.toString().padStart(6, '0')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatutBadge(ot.statut)}
            {getPrioriteBadge(ot.priorite)}
            {getTypeBadge(ot.type)}
          </div>
        </div>

        {/* Informations principales */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                Coût total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {(coutTotal / 100).toFixed(2)} MAD
              </div>
              <p className="text-xs text-gray-500 mt-1">
                MO: {(coutMainOeuvre / 100).toFixed(2)} + Pièces: {(coutPieces / 100).toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Temps passé
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {tempsTotal}h
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {interventions?.length || 0} intervention(s)
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Wrench className="h-4 w-4" />
                Équipement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium truncate">
                {equipement?.nom || "-"}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {equipement?.code || "-"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <User className="h-4 w-4" />
                Technicien
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium">
                Technicien #{ot.technicienId || "-"}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Site: {site?.nom || "-"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Description et détails */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-wrap">
                {ot.description || "Aucune description"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Date planifiée:</span>
                  <span className="font-medium">
                    {ot.datePlanifiee ? new Date(ot.datePlanifiee).toLocaleDateString('fr-FR') : "-"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Date début:</span>
                  <span className="font-medium">
                    {ot.dateDebut ? new Date(ot.dateDebut).toLocaleDateString('fr-FR') : "-"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Date fin:</span>
                  <span className="font-medium">
                    {ot.dateFin ? new Date(ot.dateFin).toLocaleDateString('fr-FR') : "-"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Durée estimée:</span>
                  <span className="font-medium">{ot.dureeEstimee || 0}h</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Créé le:</span>
                  <span className="font-medium">
                    {new Date(ot.createdAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Historique des interventions */}
        <Card>
          <CardHeader>
            <CardTitle>Historique des interventions</CardTitle>
          </CardHeader>
          <CardContent>
            {interventions && interventions.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Technicien</TableHead>
                    <TableHead>Durée</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {interventions.map((intervention: any) => (
                    <TableRow key={intervention.id}>
                      <TableCell>
                        {new Date(intervention.dateDebut).toLocaleDateString('fr-FR')}
                      </TableCell>
                      <TableCell>Technicien #{intervention.technicienId}</TableCell>
                      <TableCell>{intervention.duree || 0}h</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {intervention.description || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge className={intervention.statut === "terminee" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                          {intervention.statut === "terminee" ? "Terminée" : "En cours"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>Aucune intervention enregistrée</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

