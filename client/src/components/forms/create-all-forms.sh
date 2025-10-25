#!/bin/bash

# DemandeForm
cat > DemandeForm.tsx << 'EOF'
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

export function DemandeForm() {
  const [open, setOpen] = useState(false);
  const utils = trpc.useUtils();
  const { data: sites } = trpc.sites.getAll.useQuery();
  const { data: equipements } = trpc.equipements.getAll.useQuery();

  const createMutation = trpc.demandesIntervention.create.useMutation({
    onSuccess: () => {
      toast.success("Demande créée avec succès");
      utils.demandesIntervention.getAll.invalidate();
      setOpen(false);
    },
    onError: (error) => toast.error("Erreur: " + error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const numero = `DEM-${Date.now()}`;
    
    createMutation.mutate({
      numero,
      titre: formData.get("titre") as string,
      description: formData.get("description") as string || undefined,
      siteId: parseInt(formData.get("siteId") as string),
      equipementId: formData.get("equipementId") ? parseInt(formData.get("equipementId") as string) : undefined,
      demandeurId: 1,
      priorite: formData.get("priorite") as any,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="h-4 w-4 mr-2" />Nouvelle demande</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Créer une demande d'intervention</DialogTitle>
          <DialogDescription>Signalez un problème ou une demande de maintenance</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="titre">Titre *</Label>
              <Input id="titre" name="titre" required placeholder="Problème de climatisation" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" placeholder="Détails du problème..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="siteId">Site *</Label>
                <Select name="siteId" required>
                  <SelectTrigger><SelectValue placeholder="Sélectionner..." /></SelectTrigger>
                  <SelectContent>
                    {sites?.map((s) => <SelectItem key={s.id} value={s.id.toString()}>{s.nom}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priorite">Priorité *</Label>
                <Select name="priorite" required defaultValue="moyenne">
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
            <div className="space-y-2">
              <Label htmlFor="equipementId">Équipement concerné (optionnel)</Label>
              <Select name="equipementId">
                <SelectTrigger><SelectValue placeholder="Sélectionner..." /></SelectTrigger>
                <SelectContent>
                  {equipements?.map((e) => <SelectItem key={e.id} value={e.id.toString()}>{e.code} - {e.nom}</SelectItem>)}
                </SelectContent>
              </Select>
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
EOF

echo "✅ DemandeForm créé"
