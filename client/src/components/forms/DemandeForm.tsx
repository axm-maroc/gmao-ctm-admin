import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Plus } from "lucide-react";
import { toast } from "sonner";

interface DemandeFormProps {
  equipementId?: number;
  siteId?: number;
}

export function DemandeForm({ equipementId, siteId }: DemandeFormProps = {}) {
  const [open, setOpen] = useState(false);
  const utils = trpc.useUtils();
  const { data: equipements } = trpc.equipements.getAll.useQuery();
  const { data: sites } = trpc.sites.getAll.useQuery();
  const { data: user } = trpc.auth.me.useQuery();

  const createMutation = trpc.demandes.create.useMutation({
    onSuccess: () => {
      toast.success("Demande créée avec succès");
      utils.demandes.getAll.invalidate();
      setOpen(false);
    },
    onError: (error: any) => toast.error("Erreur: " + error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const numero = `DEM-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    
    createMutation.mutate({
      numero,
      titre: formData.get("titre") as string,
      description: formData.get("description") as string || undefined,
      priorite: formData.get("priorite") as any,
      equipementId: formData.get("equipementId") ? parseInt(formData.get("equipementId") as string) : undefined,
      siteId: parseInt(formData.get("siteId") as string),
      demandeurId: user?.id || 1,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          {equipementId ? "Créer demande pour cet équipement" : "Nouvelle demande"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer une demande d'intervention</DialogTitle>
          <DialogDescription>
            {equipementId ? "Créer une demande pour cet équipement" : "Signaler un problème ou demander une intervention"}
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
                placeholder="Bruit anormal moteur"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea 
                id="description" 
                name="description" 
                placeholder="Décrivez le problème en détail..."
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priorite">Priorité *</Label>
              <Select name="priorite" required defaultValue="normale">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="basse">Basse</SelectItem>
                  <SelectItem value="normale">Normale</SelectItem>
                  <SelectItem value="haute">Haute</SelectItem>
                  <SelectItem value="urgente">Urgente</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="equipementId">Équipement</Label>
                <Select name="equipementId" defaultValue={equipementId?.toString()}>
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
                <Select name="siteId" required defaultValue={siteId?.toString() || "1"}>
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

