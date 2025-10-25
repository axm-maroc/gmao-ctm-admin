import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Package, TrendingUp, TrendingDown } from "lucide-react";
import { toast } from "sonner";

interface MouvementStockDialogProps {
  pieceId: number;
  pieceNom: string;
  stockActuel: number;
  stockMin: number;
  unite?: string;
  type?: "entree" | "sortie" | "reappro";
}

export function MouvementStockDialog({ 
  pieceId, 
  pieceNom, 
  stockActuel, 
  stockMin,
  unite = "unité",
  type = "entree"
}: MouvementStockDialogProps) {
  const [open, setOpen] = useState(false);
  const utils = trpc.useUtils();

  const createMutation = trpc.mouvementsStock.create.useMutation({
    onSuccess: () => {
      toast.success("Mouvement de stock enregistré");
      utils.pieces.getAll.invalidate();
      utils.mouvementsStock.getAll.invalidate();
      setOpen(false);
    },
    onError: (error: any) => toast.error("Erreur: " + error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const typeMouvement = formData.get("type") as "entree" | "sortie" | "ajustement" | "transfert";
    const quantite = parseInt(formData.get("quantite") as string);
    
    createMutation.mutate({
      pieceId,
      type: typeMouvement,
      quantite,
      utilisateurId: 1,
      motif: formData.get("motif") as string || undefined,
    });
  };

  const quantiteReappro = Math.max(stockMin * 2 - stockActuel, 0);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {type === "reappro" ? (
          <Button variant="outline" size="sm" className="text-orange-600 flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Réapprovisionner
          </Button>
        ) : (
          <Button variant="outline" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Mouvement de stock
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {type === "reappro" ? "Réapprovisionner" : "Mouvement de stock"}
          </DialogTitle>
          <DialogDescription>
            {pieceNom} - Stock actuel: {stockActuel} {unite}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type de mouvement *</Label>
              <Select name="type" required defaultValue={type === "reappro" ? "entree" : "entree"}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="entree">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                      Entrée (réception)
                    </div>
                  </SelectItem>
                  <SelectItem value="sortie">
                    <div className="flex items-center gap-2">
                      <TrendingDown className="h-4 w-4 text-red-600" />
                      Sortie (consommation)
                    </div>
                  </SelectItem>
                  <SelectItem value="ajustement">Ajustement inventaire</SelectItem>
                  <SelectItem value="transfert">Transfert</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantite">Quantité *</Label>
              <Input 
                id="quantite" 
                name="quantite" 
                type="number" 
                required 
                min="1"
                defaultValue={type === "reappro" ? quantiteReappro : undefined}
                placeholder={`Quantité en ${unite}`}
              />
              {type === "reappro" && (
                <p className="text-sm text-gray-600">
                  Quantité suggérée pour atteindre le double du stock minimum
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="motif">Motif</Label>
              <Textarea 
                id="motif" 
                name="motif" 
                placeholder="Raison du mouvement..."
                rows={3}
                defaultValue={type === "reappro" ? "Réapprovisionnement automatique - stock faible" : undefined}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reference">Référence document</Label>
              <Input 
                id="reference" 
                name="reference" 
                placeholder="N° bon de livraison, commande..."
              />
            </div>

            {/* Aperçu du nouveau stock */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600">Aperçu</div>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between">
                  <span>Stock actuel:</span>
                  <span className="font-medium">{stockActuel} {unite}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Stock minimum:</span>
                  <span>{stockMin} {unite}</span>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

