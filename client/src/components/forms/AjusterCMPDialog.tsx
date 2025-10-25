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
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Edit } from "lucide-react";

interface AjusterCMPDialogProps {
  pieceId: number;
  pieceNom: string;
  cmpActuel: number;
  stockActuel: number;
  unite: string;
}

export function AjusterCMPDialog({
  pieceId,
  pieceNom,
  cmpActuel,
  stockActuel,
  unite,
}: AjusterCMPDialogProps) {
  const [open, setOpen] = useState(false);
  const [nouveauCMP, setNouveauCMP] = useState(((cmpActuel || 0) / 100).toFixed(2));
  const [motif, setMotif] = useState("");

  const utils = trpc.useUtils();
  const ajusterMutation = trpc.mouvementsStock.ajusterCMP.useMutation({
    onSuccess: () => {
      toast.success("CMP ajusté avec succès");
      utils.pieces.getById.invalidate({ id: pieceId });
      utils.mouvementsStock.getByPiece.invalidate({ pieceId });
      utils.valorisationStock.getTotal.invalidate();
      setOpen(false);
      setMotif("");
    },
    onError: (error: any) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!motif.trim()) {
      toast.error("Le motif est obligatoire");
      return;
    }

    const nouveauCMPCentimes = Math.round(parseFloat(nouveauCMP) * 100);
    
    if (nouveauCMPCentimes <= 0) {
      toast.error("Le CMP doit être supérieur à 0");
      return;
    }

    ajusterMutation.mutate({
      pieceId,
      nouveauCMP: nouveauCMPCentimes,
      motif: motif.trim(),
    });
  };

  const ancienneValorisation = ((cmpActuel || 0) * stockActuel) / 100;
  const nouvelleValorisation = (parseFloat(nouveauCMP) * stockActuel);
  const difference = nouvelleValorisation - ancienneValorisation;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit className="h-4 w-4 mr-2" />
          Ajuster CMP
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Ajuster le coût moyen pondéré</DialogTitle>
            <DialogDescription>
              Modification manuelle du CMP pour {pieceNom}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            {/* CMP actuel */}
            <div className="grid gap-2">
              <Label>CMP actuel</Label>
              <div className="flex items-center gap-2">
                <Input
                  value={((cmpActuel || 0) / 100).toFixed(2)}
                  disabled
                  className="bg-gray-50"
                />
                <span className="text-sm text-gray-600">MAD</span>
              </div>
              <p className="text-xs text-gray-500">
                Valorisation actuelle: {ancienneValorisation.toFixed(2)} MAD ({stockActuel} {unite})
              </p>
            </div>

            {/* Nouveau CMP */}
            <div className="grid gap-2">
              <Label htmlFor="nouveauCMP">
                Nouveau CMP <span className="text-red-500">*</span>
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="nouveauCMP"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={nouveauCMP}
                  onChange={(e) => setNouveauCMP(e.target.value)}
                  required
                  placeholder="0.00"
                />
                <span className="text-sm text-gray-600">MAD</span>
              </div>
              <p className="text-xs text-gray-500">
                Nouvelle valorisation: {nouvelleValorisation.toFixed(2)} MAD
                {difference !== 0 && (
                  <span className={difference > 0 ? "text-green-600" : "text-red-600"}>
                    {" "}({difference > 0 ? "+" : ""}{difference.toFixed(2)} MAD)
                  </span>
                )}
              </p>
            </div>

            {/* Motif */}
            <div className="grid gap-2">
              <Label htmlFor="motif">
                Motif de l'ajustement <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="motif"
                value={motif}
                onChange={(e) => setMotif(e.target.value)}
                required
                placeholder="Ex: Correction après inventaire, Réévaluation suite à variation du marché, Erreur de saisie..."
                rows={3}
              />
              <p className="text-xs text-gray-500">
                Le motif sera enregistré dans l'historique pour traçabilité
              </p>
            </div>

            {/* Avertissement */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
              <p className="text-sm text-yellow-800">
                ⚠️ <strong>Attention:</strong> Cette modification impactera la valorisation totale du stock.
                L'ancien CMP sera conservé dans l'historique.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={ajusterMutation.isPending}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={ajusterMutation.isPending}>
              {ajusterMutation.isPending ? "Ajustement..." : "Ajuster le CMP"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

