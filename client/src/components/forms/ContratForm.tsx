import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export function ContratForm() {
  const [open, setOpen] = useState(false);
  const utils = trpc.useUtils();
  const { data: fournisseurs } = trpc.fournisseurs.getAll.useQuery();

  const createMutation = trpc.contrats.create.useMutation({
    onSuccess: () => {
      toast.success("Contrat créé avec succès");
      utils.contrats.getAll.invalidate();
      setOpen(false);
    },
    onError: (error) => toast.error("Erreur: " + error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createMutation.mutate({
      numero: formData.get("numero") as string,
      nom: formData.get("nom") as string,
      type: formData.get("type") as any,
      fournisseurId: parseInt(formData.get("fournisseurId") as string),
      dateDebut: new Date(formData.get("dateDebut") as string),
      dateFin: new Date(formData.get("dateFin") as string),
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="h-4 w-4 mr-2" />Nouveau contrat</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Créer un contrat</DialogTitle>
          <DialogDescription>Enregistrez un nouveau contrat de maintenance ou garantie</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="numero">Numéro *</Label>
                <Input id="numero" name="numero" required placeholder="CONT-2024-001" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type *</Label>
                <Select name="type" required>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="garantie">Garantie</SelectItem>
                    <SelectItem value="assurance">Assurance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="nom">Nom du contrat *</Label>
              <Input id="nom" name="nom" required placeholder="Contrat maintenance annuelle" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fournisseurId">Fournisseur *</Label>
              <Select name="fournisseurId" required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {fournisseurs?.map((f) => <SelectItem key={f.id} value={f.id.toString()}>{f.nom}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dateDebut">Date début *</Label>
                <Input id="dateDebut" name="dateDebut" type="date" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateFin">Date fin *</Label>
                <Input id="dateFin" name="dateFin" type="date" required />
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
