import { getDb } from "./db";
import { pieces, mouvementsStock } from "../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Calcule le coût moyen pondéré (CMP) pour une pièce après un mouvement d'entrée
 * Formule: CMP = (Valeur stock ancien + Valeur entrée) / (Quantité ancienne + Quantité entrée)
 */
export async function calculerCMP(pieceId: number, quantiteEntree: number, prixUnitaireEntree: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Récupérer la pièce actuelle
  const result = await db.select().from(pieces).where(eq(pieces.id, pieceId)).limit(1);
  const piece = result[0];
  
  if (!piece) {
    throw new Error("Pièce non trouvée");
  }

  const stockActuel = piece.stockActuel || 0;
  const cmpActuel = piece.coutMoyenPondere || piece.prixUnitaire || 0;

  // Calculer le nouveau CMP
  const valeurStockAncien = stockActuel * cmpActuel;
  const valeurEntree = quantiteEntree * prixUnitaireEntree;
  const nouveauStock = stockActuel + quantiteEntree;
  
  const nouveauCMP = nouveauStock > 0 
    ? Math.round((valeurStockAncien + valeurEntree) / nouveauStock)
    : cmpActuel;

  // Mettre à jour le CMP de la pièce
  await db
    .update(pieces)
    .set({ coutMoyenPondere: nouveauCMP })
    .where(eq(pieces.id, pieceId));

  return {
    ancienCMP: cmpActuel,
    nouveauCMP,
    stockActuel,
    nouveauStock,
    valeurStockAncien,
    valeurEntree,
    valeurStockNouveau: nouveauStock * nouveauCMP,
  };
}

/**
 * Calcule la valorisation totale du stock
 */
export async function calculerValorisationTotale() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const toutesLesPieces = await db.select().from(pieces);
  
  let valorisationTotale = 0;
  let nombrePieces = 0;
  const valorisationParCategorie: Record<number, { nom: string; valeur: number; quantite: number }> = {};
  const valorisationParType: Record<string, { valeur: number; quantite: number }> = {};

  for (const piece of toutesLesPieces) {
    const stockActuel = piece.stockActuel || 0;
    const cmp = piece.coutMoyenPondere || piece.prixUnitaire || 0;
    const valeur = stockActuel * cmp;

    valorisationTotale += valeur;
    nombrePieces += stockActuel;

    // Par catégorie
    if (!valorisationParCategorie[piece.categorieId]) {
      valorisationParCategorie[piece.categorieId] = {
        nom: `Catégorie ${piece.categorieId}`,
        valeur: 0,
        quantite: 0,
      };
    }
    valorisationParCategorie[piece.categorieId].valeur += valeur;
    valorisationParCategorie[piece.categorieId].quantite += stockActuel;

    // Par type
    if (!valorisationParType[piece.type]) {
      valorisationParType[piece.type] = {
        valeur: 0,
        quantite: 0,
      };
    }
    valorisationParType[piece.type].valeur += valeur;
    valorisationParType[piece.type].quantite += stockActuel;
  }

  return {
    valorisationTotale,
    nombrePieces,
    nombreReferences: toutesLesPieces.length,
    valorisationParCategorie: Object.entries(valorisationParCategorie).map(([id, data]) => ({
      categorieId: parseInt(id),
      ...data,
    })),
    valorisationParType: Object.entries(valorisationParType).map(([type, data]) => ({
      type,
      ...data,
    })),
  };
}

/**
 * Obtient l'historique des prix pour une pièce
 */
export async function getHistoriquePrix(pieceId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Récupérer tous les mouvements d'entrée avec prix
  const mouvements = await db
    .select()
    .from(mouvementsStock)
    .where(eq(mouvementsStock.pieceId, pieceId))
    .orderBy(mouvementsStock.createdAt);

  const historique = mouvements
    .filter(m => m.type === "entree" && m.prixUnitaire !== null)
    .map(m => ({
      date: m.createdAt,
      prixUnitaire: m.prixUnitaire,
      quantite: m.quantite,
      motif: m.motif,
    }));

  return historique;
}

