import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { AlertTriangle, Bell, Package } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export function StockAlertsCard() {
  const [, setLocation] = useLocation();
  const { data: piecesStockFaible, refetch } = trpc.pieces.getStockFaible.useQuery();
  
  const checkAndNotifyMutation = trpc.stockAlerts.checkAndNotify.useMutation({
    onSuccess: (data) => {
      if (data.count > 0) {
        toast.success(`Notification envoyée pour ${data.count} pièce(s) en stock faible`);
      } else {
        toast.info("Aucune pièce en stock faible");
      }
      refetch();
    },
    onError: (error) => {
      toast.error("Erreur lors de l'envoi de la notification: " + error.message);
    },
  });

  const handleNotify = () => {
    checkAndNotifyMutation.mutate();
  };

  const piecesCritiques = piecesStockFaible?.filter(
    (p) => (p.stockActuel || 0) < (p.stockMin || 0) / 2
  ) || [];

  const piecesFaibles = piecesStockFaible?.filter(
    (p) => (p.stockActuel || 0) >= (p.stockMin || 0) / 2
  ) || [];

  if (!piecesStockFaible || piecesStockFaible.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <Package className="h-4 w-4 text-green-600" />
            Alertes stock (0)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-4">
            <div className="text-center">
              <div className="text-green-600 text-4xl mb-2">✓</div>
              <p className="text-sm text-gray-600">Stock suffisant pour toutes les pièces</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-orange-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            Alertes stock ({piecesStockFaible.length})
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleNotify}
            disabled={checkAndNotifyMutation.isPending}
            className="flex items-center gap-1"
          >
            <Bell className="h-3 w-3" />
            {checkAndNotifyMutation.isPending ? "Envoi..." : "Notifier"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {piecesCritiques.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-red-100 text-red-800">
                  {piecesCritiques.length} Critique{piecesCritiques.length > 1 ? "s" : ""}
                </Badge>
              </div>
              <div className="space-y-1">
                {piecesCritiques.slice(0, 3).map((piece) => (
                  <div
                    key={piece.id}
                    className="flex items-center justify-between text-sm p-2 bg-red-50 rounded"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-red-900">{piece.nom}</div>
                      <div className="text-xs text-red-700">
                        Stock: {piece.stockActuel} {piece.unite} (min: {piece.stockMin})
                      </div>
                    </div>
                  </div>
                ))}
                {piecesCritiques.length > 3 && (
                  <div className="text-xs text-gray-500 pl-2">
                    +{piecesCritiques.length - 3} autre(s)
                  </div>
                )}
              </div>
            </div>
          )}

          {piecesFaibles.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-orange-100 text-orange-800">
                  {piecesFaibles.length} Faible{piecesFaibles.length > 1 ? "s" : ""}
                </Badge>
              </div>
              <div className="space-y-1">
                {piecesFaibles.slice(0, 2).map((piece) => (
                  <div
                    key={piece.id}
                    className="flex items-center justify-between text-sm p-2 bg-orange-50 rounded"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-orange-900">{piece.nom}</div>
                      <div className="text-xs text-orange-700">
                        Stock: {piece.stockActuel} {piece.unite}
                      </div>
                    </div>
                  </div>
                ))}
                {piecesFaibles.length > 2 && (
                  <div className="text-xs text-gray-500 pl-2">
                    +{piecesFaibles.length - 2} autre(s)
                  </div>
                )}
              </div>
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            className="w-full mt-2"
            onClick={() => setLocation("/stock")}
          >
            Voir tout le stock
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

