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

export function PieceForm() {
  const [open, setOpen] = useState(false);
  const utils = trpc.useUtils();
  const { data: categoriesPieces } = trpc.categoriesPieces.getAll.useQuery();

  const createMutation = trpc.pieces.create.useMutation({
    onSuccess: () => {
      toast.success("Créé avec succès");
      utils.pieces.getAll.invalidate();
      setOpen(false);
    },
    onError: (error: any) => toast.error("Erreur: " + error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    createMutation.mutate({
      code: formData.get("code") as string,
      nom: formData.get("nom") as string,
      categorieId: parseInt(formData.get("categorieId") as string),
      type: formData.get("type") as any,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="h-4 w-4 mr-2" />Nouvelle pièce</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer une pièce de rechange</DialogTitle>
          <DialogDescription>Ajoutez une pièce au catalogue</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Code *</Label>
                <Input id="code" name="code" required placeholder="PIECE-001" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="categorieId">Catégorie *</Label>
                <Select name="categorieId" required>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categoriesPieces?.map((c) => <SelectItem key={c.id} value={c.id.toString()}>{c.nom}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="nom">Nom *</Label>
              <Input id="nom" name="nom" required placeholder="Filtre à huile" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Type *</Label>
              <Select name="type" required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="piece_rechange">Pièce de rechange</SelectItem>
                  <SelectItem value="consommable">Consommable</SelectItem>
                  <SelectItem value="epi">EPI</SelectItem>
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
