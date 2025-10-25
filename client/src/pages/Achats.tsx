import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { ShoppingCart, Plus, Package, CheckCircle, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";

export default function Achats() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedStatut, setSelectedStatut] = useState<string>("all");
  const { user } = useAuth();

  const { data: commandes, refetch } = trpc.commandesAchat.getAll.useQuery();
  const { data: fournisseurs } = trpc.fournisseurs.getAll.useQuery();

  const createMutation = trpc.commandesAchat.create.useMutation({
    onSuccess: () => {
      toast.success("Commande créée avec succès");
      setIsDialogOpen(false);
      refetch();
    },
    onError: (error: any) => {
      toast.error("Erreur lors de la création: " + error.message);
    },
  });

  const updateMutation = trpc.commandesAchat.update.useMutation({
    onSuccess: () => {
      toast.success("Statut mis à jour");
      refetch();
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    if (!user) {
      toast.error("Utilisateur non connecté");
      return;
    }

    createMutation.mutate({
      numero: formData.get("numero") as string,
      fournisseurId: parseInt(formData.get("fournisseurId") as string),
      createdBy: user.id,
      notes: formData.get("notes") as string || undefined,
    });
  };

  const filteredCommandes = commandes?.filter((c: any) =>
    selectedStatut === "all" ? true : c.statut === selectedStatut
  );

  const stats = {
    total: commandes?.length || 0,
    brouillon: commandes?.filter((c: any) => c.statut === "brouillon").length || 0,
    validee: commandes?.filter((c: any) => c.statut === "validee").length || 0,
    recue: commandes?.filter((c: any) => c.statut === "recue").length || 0,
  };

  const getStatutBadge = (statut: string) => {
    const badges: Record<string, { icon: any; color: string; label: string }> = {
      brouillon: { icon: Clock, color: "text-gray-600 bg-gray-100", label: "Brouillon" },
      validee: { icon: CheckCircle, color: "text-blue-600 bg-blue-100", label: "Validée" },
      envoyee: { icon: ShoppingCart, color: "text-indigo-600 bg-indigo-100", label: "Envoyée" },
      recue: { icon: Package, color: "text-green-600 bg-green-100", label: "Reçue" },
      annulee: { icon: XCircle, color: "text-red-600 bg-red-100", label: "Annulée" },
    };

    const badge = badges[statut] || badges.brouillon;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        <Icon className="h-3 w-3" />
        {badge.label}
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Achats et Commandes</h1>
            <p className="text-gray-600 mt-1">Gestion des commandes fournisseurs CTM</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nouvelle commande
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Créer une commande fournisseur</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="numero">Numéro de commande *</Label>
                  <Input
                    id="numero"
                    name="numero"
                    placeholder="CMD-2024-001"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="fournisseurId">Fournisseur *</Label>
                  <Select name="fournisseurId" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un fournisseur" />
                    </SelectTrigger>
                    <SelectContent>
                      {fournisseurs?.map((f: any) => (
                        <SelectItem key={f.id} value={f.id.toString()}>
                          {f.nom} - {f.type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Input
                    id="notes"
                    name="notes"
                    placeholder="Notes ou instructions spéciales"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Annuler
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Création..." : "Créer la commande"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total commandes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Brouillons
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-600">{stats.brouillon}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Validées
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{stats.validee}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Reçues
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.recue}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Liste des commandes</CardTitle>
              <Select value={selectedStatut} onValueChange={setSelectedStatut}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="brouillon">Brouillon</SelectItem>
                  <SelectItem value="validee">Validée</SelectItem>
                  <SelectItem value="envoyee">Envoyée</SelectItem>
                  <SelectItem value="recue">Reçue</SelectItem>
                  <SelectItem value="annulee">Annulée</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Numéro</th>
                    <th className="text-left py-3 px-4">Date création</th>
                    <th className="text-left py-3 px-4">Fournisseur</th>
                    <th className="text-left py-3 px-4">Montant (MAD)</th>
                    <th className="text-left py-3 px-4">Statut</th>
                    <th className="text-left py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCommandes && filteredCommandes.length > 0 ? (
                    filteredCommandes.map((commande: any) => {
                      const fournisseur = fournisseurs?.find((f: any) => f.id === commande.fournisseurId);
                      return (
                        <tr key={commande.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium">{commande.numero}</td>
                          <td className="py-3 px-4">
                            {new Date(commande.createdAt).toLocaleDateString("fr-FR")}
                          </td>
                          <td className="py-3 px-4">{fournisseur?.nom || "N/A"}</td>
                          <td className="py-3 px-4 font-semibold">
                            {(commande.montantTotal || 0).toLocaleString()} MAD
                          </td>
                          <td className="py-3 px-4">{getStatutBadge(commande.statut)}</td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              {commande.statut === "brouillon" && (
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    updateMutation.mutate({
                                      id: commande.id,
                                      data: { statut: "validee" },
                                    })
                                  }
                                >
                                  Valider
                                </Button>
                              )}
                              {commande.statut === "validee" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    updateMutation.mutate({
                                      id: commande.id,
                                      data: { statut: "envoyee" },
                                    })
                                  }
                                >
                                  Marquer envoyée
                                </Button>
                              )}
                              {commande.statut === "envoyee" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    updateMutation.mutate({
                                      id: commande.id,
                                      data: { statut: "recue" },
                                    })
                                  }
                                >
                                  Marquer reçue
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-gray-500">
                        Aucune commande trouvée
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

