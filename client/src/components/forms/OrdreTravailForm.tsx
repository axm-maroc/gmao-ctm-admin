import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Plus } from "lucide-react";
import { toast } from "sonner";

interface OrdreTravailFormProps {
  demandeId?: number;
  equipementId?: number;
  defaultValues?: {
    titre?: string;
    description?: string;
    type?: string;
    priorite?: string;
    equipementId?: number;
    siteId?: number;
  };
}

export function OrdreTravailForm({ demandeId, equipementId, defaultValues }: OrdreTravailFormProps = {}) {
  const [open, setOpen] = useState(false);
  const utils = trpc.useUtils();
  const { data: equipements } = trpc.equipements.getAll.useQuery();
  const { data: sites } = trpc.sites.getAll.useQuery();

  const createMutation = trpc.ordresTravail.create.useMutation({
    onSuccess: () => {
      toast.success("Ordre de travail créé avec succès");
      utils.ordresTravail.getAll.invalidate();
      if (demandeId) {
        // Mettre à jour le statut de la demande
        utils.demandes.getAll.invalidate();
      }
      setOpen(false);
    },
    onError: (error: any) => toast.error("Erreur: " + error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const numero = `OT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    
    createMutation.mutate({
      numero,
      titre: formData.get("titre") as string,
      description: formData.get("description") as string || undefined,
      type: formData.get("type") as any,
      priorite: formData.get("priorite") as any,
      equipementId: formData.get("equipementId") ? parseInt(formData.get("equipementId") as string) : undefined,
      siteId: formData.get("siteId") ? parseInt(formData.get("siteId") as string) : 1,
      demandeId: demandeId,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          {demandeId ? "Créer OT depuis demande" : "Nouvel ordre de travail"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer un ordre de travail</DialogTitle>
          <DialogDescription>
            {demandeId ? "Créer un ordre de travail à partir de la demande" : "Planifiez une intervention de maintenance"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="titre">Titre *</Label>
              <Input 
                id="titre" 
                name="titre" 
                required 
                placeholder="Révision 10 000 km"
                defaultValue={defaultValues?.titre}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea 
                id="description" 
                name="description" 
                placeholder="Détails de l'intervention..."
                rows={3}
                defaultValue={defaultValues?.description}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type *</Label>
                <Select name="type" required defaultValue={defaultValues?.type || "corrective"}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="corrective">Corrective</SelectItem>
                    <SelectItem value="preventive">Préventive</SelectItem>
                    <SelectItem value="predictive">Prédictive</SelectItem>
                    <SelectItem value="reglementaire">Réglementaire</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priorite">Priorité *</Label>
                <Select name="priorite" required defaultValue={defaultValues?.priorite || "moyenne"}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="basse">Basse</SelectItem>
                    <SelectItem value="moyenne">Moyenne</SelectItem>
                    <SelectItem value="haute">Haute</SelectItem>
                    <SelectItem value="urgente">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="equipementId">Équipement</Label>
                <Select name="equipementId" defaultValue={defaultValues?.equipementId?.toString() || equipementId?.toString()}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner..." /></SelectTrigger>
                  <SelectContent>
                    {equipements?.map((eq) => (
                      <SelectItem key={eq.id} value={eq.id.toString()}>
                        {eq.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteId">Site *</Label>
                <Select name="siteId" required defaultValue={defaultValues?.siteId?.toString() || "1"}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {sites?.map((site) => (
                      <SelectItem key={site.id} value={site.id.toString()}>
                        {site.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Création..." : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

