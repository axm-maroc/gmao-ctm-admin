import { notifyOwner } from "./_core/notification";
import { getDb } from "./db";
import { pieces } from "../drizzle/schema";
import { lte } from "drizzle-orm";

/**
 * Vérifie les niveaux de stock et envoie des notifications si nécessaire
 */
export async function checkStockLevelsAndNotify() {
  const db = await getDb();
  if (!db) {
    console.warn("[StockAlerts] Database not available");
    return;
  }

  try {
    // Récupérer toutes les pièces avec stock faible
    const piecesStockFaible = await db
      .select()
      .from(pieces)
      .where(lte(pieces.stockActuel, pieces.seuilAlerte));

    if (piecesStockFaible.length === 0) {
      return; // Pas d'alertes
    }

    // Grouper par niveau de criticité
    const critique = piecesStockFaible.filter(
      (p) => (p.stockActuel || 0) <= (p.seuilAlerte || 0) && (p.stockActuel || 0) < (p.stockMin || 0) / 2
    );
    const faible = piecesStockFaible.filter(
      (p) => (p.stockActuel || 0) > (p.stockMin || 0) / 2 && (p.stockActuel || 0) <= (p.seuilAlerte || 0)
    );

    // Construire le message de notification
    let content = `🔔 **Alerte Stock GMAO - CTM**\n\n`;
    
    if (critique.length > 0) {
      content += `⚠️ **${critique.length} pièce(s) en stock CRITIQUE:**\n`;
      critique.forEach((p) => {
        content += `- ${p.nom} (${p.code}): ${p.stockActuel} ${p.unite || "unités"} (seuil: ${p.seuilAlerte})\n`;
      });
      content += `\n`;
    }

    if (faible.length > 0) {
      content += `⚡ **${faible.length} pièce(s) en stock FAIBLE:**\n`;
      faible.slice(0, 5).forEach((p) => {
        content += `- ${p.nom} (${p.code}): ${p.stockActuel} ${p.unite || "unités"} (seuil: ${p.seuilAlerte})\n`;
      });
      if (faible.length > 5) {
        content += `... et ${faible.length - 5} autre(s)\n`;
      }
    }

    content += `\n📊 Consultez le tableau de bord pour plus de détails.`;

    // Envoyer la notification
    const success = await notifyOwner({
      title: `Alerte Stock: ${piecesStockFaible.length} pièce(s) à réapprovisionner`,
      content,
    });

    if (success) {
      console.log(`[StockAlerts] Notification envoyée pour ${piecesStockFaible.length} pièce(s)`);
    } else {
      console.warn(`[StockAlerts] Échec de l'envoi de la notification`);
    }

    return piecesStockFaible;
  } catch (error) {
    console.error("[StockAlerts] Erreur lors de la vérification des stocks:", error);
    return [];
  }
}

/**
 * Notifie pour une pièce spécifique qui vient de passer sous le seuil
 */
export async function notifyStockFaible(pieceId: number, pieceNom: string, stockActuel: number, seuilAlerte: number, unite: string) {
  try {
    const success = await notifyOwner({
      title: `⚠️ Stock faible: ${pieceNom}`,
      content: `La pièce **${pieceNom}** est passée sous le seuil d'alerte.\n\n` +
        `Stock actuel: ${stockActuel} ${unite}\n` +
        `Seuil d'alerte: ${seuilAlerte} ${unite}\n\n` +
        `🔄 Réapprovisionnement recommandé.`,
    });

    if (success) {
      console.log(`[StockAlerts] Notification envoyée pour ${pieceNom}`);
    }

    return success;
  } catch (error) {
    console.error("[StockAlerts] Erreur lors de la notification:", error);
    return false;
  }
}

