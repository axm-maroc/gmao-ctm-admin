import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export function EquipementForm() {
  const [open, setOpen] = useState(false);
  const utils = trpc.useUtils();
  const { data: sites } = trpc.sites.getAll.useQuery();
  const { data: categories } = trpc.categoriesEquipement.getAll.useQuery();

  const createMutation = trpc.equipements.create.useMutation({
    onSuccess: () => {
      toast.success("Équipement créé avec succès");
      utils.equipements.getAll.invalidate();
      setOpen(false);
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    createMutation.mutate({
      code: formData.get("code") as string,
      nom: formData.get("nom") as string,
      categorieId: parseInt(formData.get("categorieId") as string),
      siteId: parseInt(formData.get("siteId") as string),
      description: formData.get("description") as string || undefined,
      fabricant: formData.get("fabricant") as string || undefined,
      modele: formData.get("modele") as string || undefined,
      numeroSerie: formData.get("numeroSerie") as string || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Nouvel équipement
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer un nouvel équipement</DialogTitle>
          <DialogDescription>
            Ajoutez un équipement au parc CTM
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Code *</Label>
                <Input id="code" name="code" required placeholder="BUS-007" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="categorieId">Catégorie *</Label>
                <Select name="categorieId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner..." />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()}>
                        {c.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nom">Nom *</Label>
              <Input id="nom" name="nom" required placeholder="Autocar Iveco Evadys" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" placeholder="Autocar grand tourisme..." />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fabricant">Fabricant</Label>
                <Input id="fabricant" name="fabricant" placeholder="Iveco" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="modele">Modèle</Label>
                <Input id="modele" name="modele" placeholder="Evadys H" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="numeroSerie">Numéro de série</Label>
                <Input id="numeroSerie" name="numeroSerie" placeholder="IV2024-001" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteId">Site *</Label>
                <Select name="siteId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner..." />
                  </SelectTrigger>
                  <SelectContent>
                    {sites?.map((s) => (
                      <SelectItem key={s.id} value={s.id.toString()}>
                        {s.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Création..." : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

