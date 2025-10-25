import { useParams, useLocation } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, FileText, DollarSign, Calendar, AlertTriangle, TrendingUp, Package } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ContratDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const contratId = parseInt(id || "0");

  const { data: contrat, isLoading } = trpc.contrats.getById.useQuery({ id: contratId });
  const { data: fournisseurs } = trpc.fournisseurs.getAll.useQuery();
  const { data: equipements } = trpc.equipements.getAll.useQuery();
  const { data: commandes } = trpc.commandesAchat.getAll.useQuery();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p>Chargement...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!contrat) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p>Contrat non trouvé</p>
        </div>
      </DashboardLayout>
    );
  }

  const fournisseur = fournisseurs?.find((f) => f.id === contrat.fournisseurId);
  const equipement = equipements?.find((e) => e.id === contrat.equipementId);
  
  // Calculer les statistiques du contrat
  const dateDebut = new Date(contrat.dateDebut);
  const dateFin = new Date(contrat.dateFin);
  const aujourdhui = new Date();
  const dureeTotal = dateFin.getTime() - dateDebut.getTime();
  const dureeEcoulee = aujourdhui.getTime() - dateDebut.getTime();
  const pourcentageEcoule = Math.min(100, Math.max(0, (dureeEcoulee / dureeTotal) * 100));
  const joursRestants = Math.ceil((dateFin.getTime() - aujourdhui.getTime()) / (1000 * 60 * 60 * 24));
  
  const getStatutBadge = (statut: string) => {
    const config: Record<string, { label: string; color: string }> = {
      actif: { label: "Actif", color: "bg-green-100 text-green-800" },
      expire: { label: "Expiré", color: "bg-red-100 text-red-800" },
      suspendu: { label: "Suspendu", color: "bg-yellow-100 text-yellow-800" },
      resilie: { label: "Résilié", color: "bg-gray-100 text-gray-800" },
    };
    const { label, color } = config[statut] || config.actif;
    return <Badge className={color}>{label}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    const config: Record<string, { label: string; color: string }> = {
      maintenance: { label: "Maintenance", color: "bg-blue-100 text-blue-800" },
      garantie: { label: "Garantie", color: "bg-green-100 text-green-800" },
      fourniture: { label: "Fourniture", color: "bg-purple-100 text-purple-800" },
      service: { label: "Service", color: "bg-orange-100 text-orange-800" },
    };
    const { label, color } = config[type] || config.maintenance;
    return <Badge className={color}>{label}</Badge>;
  };

  // Filtrer les commandes liées au fournisseur du contrat
  const commandesContrat = commandes?.filter((c) => c.fournisseurId === contrat.fournisseurId) || [];
  const montantTotalCommandes = commandesContrat.reduce((sum, c) => sum + (c.montantTotal || 0), 0);

  // Calculer le respect du SLA (exemple simplifié)
  const commandesLivrees = commandesContrat.filter((c) => c.statut === "recue").length;
  const tauxLivraison = commandesContrat.length > 0 ? (commandesLivrees / commandesContrat.length) * 100 : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => setLocation("/contrats")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{contrat.nom}</h1>
              <p className="text-gray-600 mt-1">Numéro: {contrat.numero}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatutBadge(contrat.statut)}
            {getTypeBadge(contrat.type)}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                Montant annuel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {((contrat.montant || 0) / 100).toFixed(2)} {contrat.devise || "MAD"}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Dépensé: {(montantTotalCommandes / 100).toFixed(2)} MAD
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Durée restante
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {joursRestants > 0 ? joursRestants : 0} jours
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {pourcentageEcoule.toFixed(0)}% écoulé
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Respect SLA
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {tauxLivraison.toFixed(0)}%
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {commandesLivrees}/{commandesContrat.length} livrées
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Package className="h-4 w-4" />
                Commandes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {commandesContrat.length}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Total commandes
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Progression du contrat */}
        <Card>
          <CardHeader>
            <CardTitle>Progression du contrat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Durée écoulée</span>
                  <span className="font-medium">{pourcentageEcoule.toFixed(0)}%</span>
                </div>
                <Progress value={pourcentageEcoule} className="h-2" />
              </div>
              
              {joursRestants <= 30 && joursRestants > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">
                      Contrat expire bientôt
                    </p>
                    <p className="text-xs text-yellow-700 mt-1">
                      Le contrat expire dans {joursRestants} jours. Pensez à le renouveler.
                    </p>
                  </div>
                </div>
              )}

              {joursRestants <= 0 && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3 flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-800">
                      Contrat expiré
                    </p>
                    <p className="text-xs text-red-700 mt-1">
                      Ce contrat a expiré depuis {Math.abs(joursRestants)} jours.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Informations du contrat */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations générales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Fournisseur:</span>
                  <span className="font-medium">{fournisseur?.nom || "-"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Équipement:</span>
                  <span className="font-medium">{equipement?.nom || "Tous"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Date début:</span>
                  <span className="font-medium">
                    {new Date(contrat.dateDebut).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Date fin:</span>
                  <span className="font-medium">
                    {new Date(contrat.dateFin).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Alerte renouvellement:</span>
                  <span className="font-medium">
                    {contrat.alerteRenouvellement || 30} jours avant
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Fréquence paiement:</span>
                  <span className="font-medium">
                    {contrat.frequencePaiement || "-"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Conditions SLA</CardTitle>
            </CardHeader>
            <CardContent>
              {contrat.sla ? (
                <div className="prose prose-sm max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap">{contrat.sla}</p>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Aucune condition SLA définie</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Description */}
        {contrat.description && (
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-wrap">{contrat.description}</p>
            </CardContent>
          </Card>
        )}

        {/* Historique des commandes */}
        <Card>
          <CardHeader>
            <CardTitle>Commandes liées au contrat</CardTitle>
          </CardHeader>
          <CardContent>
            {commandesContrat.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Numéro</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Date livraison</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {commandesContrat.map((commande: any) => (
                    <TableRow key={commande.id}>
                      <TableCell className="font-medium">{commande.numero}</TableCell>
                      <TableCell>
                        {new Date(commande.dateCommande).toLocaleDateString('fr-FR')}
                      </TableCell>
                      <TableCell>
                        {((commande.montantTotal || 0) / 100).toFixed(2)} MAD
                      </TableCell>
                      <TableCell>
                        <Badge className={
                          commande.statut === "recue" ? "bg-green-100 text-green-800" :
                          commande.statut === "envoyee" ? "bg-blue-100 text-blue-800" :
                          "bg-yellow-100 text-yellow-800"
                        }>
                          {commande.statut === "recue" ? "Reçue" :
                           commande.statut === "envoyee" ? "Envoyée" :
                           commande.statut === "validee" ? "Validée" : 
                           commande.statut === "brouillon" ? "Brouillon" : "Annulée"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {commande.dateLivraison ? 
                          new Date(commande.dateLivraison).toLocaleDateString('fr-FR') : 
                          "-"
                        }
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>Aucune commande liée à ce contrat</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

