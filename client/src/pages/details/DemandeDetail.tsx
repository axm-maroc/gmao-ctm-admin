import { useParams, useLocation } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Wrench } from "lucide-react";
import { OrdreTravailForm } from "@/components/forms/OrdreTravailForm";

export default function DemandeDetail() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const demandeId = parseInt(params.id || "0");

  const { data: demande, isLoading } = trpc.demandes.getById.useQuery({ id: demandeId });
  const { data: equipement } = trpc.equipements.getById.useQuery(
    { id: demande?.equipementId || 0 },
    { enabled: !!demande?.equipementId }
  );
  const { data: site } = trpc.sites.getById.useQuery(
    { id: demande?.siteId || 0 },
    { enabled: !!demande?.siteId }
  );

  if (isLoading) return <DashboardLayout><div className="p-6">Chargement...</div></DashboardLayout>;
  if (!demande) return <DashboardLayout><div className="p-6">Demande non trouvée</div></DashboardLayout>;

  const getPrioriteBadge = (priorite: string) => {
    const colors: Record<string, string> = {
      basse: "bg-gray-100 text-gray-800",
      normale: "bg-blue-100 text-blue-800",
      haute: "bg-orange-100 text-orange-800",
      urgente: "bg-red-100 text-red-800",
    };
    return <Badge className={colors[priorite] || colors.normale}>{priorite}</Badge>;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/demandes")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{demande.titre}</h1>
              <p className="text-gray-600 mt-1">{demande.numero}</p>
            </div>
          </div>
          {getPrioriteBadge(demande.priorite)}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <OrdreTravailForm 
              demandeId={demande.id}
              defaultValues={{
                titre: demande.titre,
                description: demande.description || undefined,
                type: "corrective",
                priorite: demande.priorite,
                equipementId: demande.equipementId || undefined,
                siteId: demande.siteId,
              }}
            />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">Statut:</span>
                <Badge variant="outline">{demande.statut}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">Priorité:</span>
                {getPrioriteBadge(demande.priorite)}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">Équipement:</span>
                <span className="font-medium">{equipement?.nom || "-"}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">Site:</span>
                <span className="font-medium">{site?.nom || "-"}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">Date:</span>
                <span className="font-medium">{new Date(demande.createdAt).toLocaleDateString("fr-FR")}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{demande.description || "Aucune description"}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
