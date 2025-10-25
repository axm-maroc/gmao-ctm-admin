import { eq, desc, and, gte, lte, sql, or, like, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  sites,
  InsertSite,
  categoriesEquipement,
  InsertCategorieEquipement,
  equipements,
  InsertEquipement,
  capteurs,
  InsertCapteur,
  mesuresCapteurs,
  InsertMesureCapteur,
  demandesIntervention,
  InsertDemandeIntervention,
  ordresTravail,
  InsertOrdreTravail,
  interventions,
  InsertIntervention,
  plansMaintenance,
  InsertPlanMaintenance,
  fournisseurs,
  InsertFournisseur,
  contrats,
  InsertContrat,
  categoriesPieces,
  InsertCategoriePiece,
  pieces,
  InsertPiece,
  mouvementsStock,
  InsertMouvementStock,
  commandesAchat,
  InsertCommandeAchat,
  lignesCommande,
  InsertLigneCommande,
  documents,
  InsertDocument,
  notifications,
  InsertNotification,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============= USERS =============
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "phone", "specialite"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (user.disponible !== undefined) {
      values.disponible = user.disponible;
      updateSet.disponible = user.disponible;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users).orderBy(desc(users.createdAt));
}

export async function getTechniciens() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users).where(eq(users.role, "technicien"));
}

// ============= SITES =============
export async function createSite(site: InsertSite) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(sites).values(site);
  return result;
}

export async function getAllSites() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(sites).where(eq(sites.actif, true)).orderBy(sites.nom);
}

export async function getSiteById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(sites).where(eq(sites.id, id)).limit(1);
  return result[0];
}

export async function updateSite(id: number, data: Partial<InsertSite>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(sites).set(data).where(eq(sites.id, id));
}

// ============= CATEGORIES EQUIPEMENT =============
export async function createCategorieEquipement(categorie: InsertCategorieEquipement) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(categoriesEquipement).values(categorie);
}

export async function getAllCategoriesEquipement() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categoriesEquipement).orderBy(categoriesEquipement.ordre, categoriesEquipement.nom);
}

export async function getCategoriesEquipementArborescence() {
  const db = await getDb();
  if (!db) return [];
  const allCategories = await db.select().from(categoriesEquipement).orderBy(categoriesEquipement.niveau, categoriesEquipement.ordre);
  return allCategories;
}

// ============= EQUIPEMENTS =============
export async function createEquipement(equipement: InsertEquipement) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(equipements).values(equipement);
}

export async function getAllEquipements() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(equipements).where(eq(equipements.actif, true)).orderBy(desc(equipements.createdAt));
}

export async function getEquipementById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(equipements).where(eq(equipements.id, id)).limit(1);
  return result[0];
}

export async function getEquipementsByCategorie(categorieId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(equipements).where(and(eq(equipements.categorieId, categorieId), eq(equipements.actif, true)));
}

export async function getEquipementsBySite(siteId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(equipements).where(and(eq(equipements.siteId, siteId), eq(equipements.actif, true)));
}

export async function updateEquipement(id: number, data: Partial<InsertEquipement>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(equipements).set(data).where(eq(equipements.id, id));
}

export async function searchEquipements(searchTerm: string) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(equipements)
    .where(
      and(
        eq(equipements.actif, true),
        or(
          like(equipements.code, `%${searchTerm}%`),
          like(equipements.nom, `%${searchTerm}%`),
          like(equipements.description, `%${searchTerm}%`)
        )
      )
    )
    .limit(50);
}

// ============= CAPTEURS IoT =============
export async function createCapteur(capteur: InsertCapteur) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(capteurs).values(capteur);
}

export async function getCapteursByEquipement(equipementId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(capteurs).where(and(eq(capteurs.equipementId, equipementId), eq(capteurs.actif, true)));
}

export async function createMesureCapteur(mesure: InsertMesureCapteur) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(mesuresCapteurs).values(mesure);
}

export async function getMesuresCapteur(capteurId: number, limit: number = 100) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(mesuresCapteurs).where(eq(mesuresCapteurs.capteurId, capteurId)).orderBy(desc(mesuresCapteurs.timestamp)).limit(limit);
}

// ============= DEMANDES INTERVENTION =============
export async function createDemandeIntervention(demande: InsertDemandeIntervention) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(demandesIntervention).values(demande);
}

export async function getAllDemandesIntervention() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(demandesIntervention).orderBy(desc(demandesIntervention.dateDemande));
}

export async function getDemandeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(demandesIntervention).where(eq(demandesIntervention.id, id)).limit(1);
  return result[0];
}

export async function updateDemandeIntervention(id: number, data: Partial<InsertDemandeIntervention>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(demandesIntervention).set(data).where(eq(demandesIntervention.id, id));
}

export async function getDemandesByStatut(statut: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(demandesIntervention).where(eq(demandesIntervention.statut, statut as any)).orderBy(desc(demandesIntervention.dateDemande));
}

// ============= ORDRES DE TRAVAIL =============
export async function createOrdreTravail(ordre: InsertOrdreTravail) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(ordresTravail).values(ordre);
}

export async function getAllOrdresTravail() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(ordresTravail).orderBy(desc(ordresTravail.createdAt));
}

export async function getOrdreTravailById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(ordresTravail).where(eq(ordresTravail.id, id)).limit(1);
  return result[0];
}

export async function updateOrdreTravail(id: number, data: Partial<InsertOrdreTravail>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(ordresTravail).set(data).where(eq(ordresTravail.id, id));
}

export async function getOrdresTravailByTechnicien(technicienId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(ordresTravail).where(eq(ordresTravail.technicienId, technicienId)).orderBy(desc(ordresTravail.datePlanifiee));
}

export async function getOrdresTravailByEquipement(equipementId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(ordresTravail).where(eq(ordresTravail.equipementId, equipementId)).orderBy(desc(ordresTravail.createdAt));
}

export async function getOrdresTravailByType(type: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(ordresTravail).where(eq(ordresTravail.type, type as any)).orderBy(desc(ordresTravail.createdAt));
}

// ============= INTERVENTIONS =============
export async function createIntervention(intervention: InsertIntervention) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(interventions).values(intervention);
}

export async function getInterventionsByOT(ordreTravailId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(interventions).where(eq(interventions.ordreTravailId, ordreTravailId)).orderBy(desc(interventions.dateDebut));
}

export async function getInterventionsByTechnicien(technicienId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(interventions).where(eq(interventions.technicienId, technicienId)).orderBy(desc(interventions.dateDebut));
}

// ============= PLANS MAINTENANCE =============
export async function createPlanMaintenance(plan: InsertPlanMaintenance) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(plansMaintenance).values(plan);
}

export async function getAllPlansMaintenance() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(plansMaintenance).where(eq(plansMaintenance.actif, true)).orderBy(plansMaintenance.nom);
}

export async function getPlanMaintenanceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(plansMaintenance).where(eq(plansMaintenance.id, id)).limit(1);
  return result[0];
}

export async function updatePlanMaintenance(id: number, data: Partial<InsertPlanMaintenance>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(plansMaintenance).set(data).where(eq(plansMaintenance.id, id));
}

export async function getPlansByEquipement(equipementId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(plansMaintenance).where(and(eq(plansMaintenance.equipementId, equipementId), eq(plansMaintenance.actif, true)));
}

// ============= FOURNISSEURS =============
export async function createFournisseur(fournisseur: InsertFournisseur) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(fournisseurs).values(fournisseur);
}

export async function getAllFournisseurs() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(fournisseurs).where(eq(fournisseurs.actif, true)).orderBy(fournisseurs.nom);
}

export async function getFournisseurById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(fournisseurs).where(eq(fournisseurs.id, id)).limit(1);
  return result[0];
}

export async function updateFournisseur(id: number, data: Partial<InsertFournisseur>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(fournisseurs).set(data).where(eq(fournisseurs.id, id));
}

// ============= CONTRATS =============
export async function createContrat(contrat: InsertContrat) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(contrats).values(contrat);
}

export async function getAllContrats() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(contrats).orderBy(desc(contrats.dateDebut));
}

export async function getContratById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(contrats).where(eq(contrats.id, id)).limit(1);
  return result[0];
}

export async function updateContrat(id: number, data: Partial<InsertContrat>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(contrats).set(data).where(eq(contrats.id, id));
}

export async function getContratsActifs() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(contrats).where(eq(contrats.statut, "actif")).orderBy(contrats.dateFin);
}

export async function getContratsExpirantBientot(jours: number = 30) {
  const db = await getDb();
  if (!db) return [];
  const dateLimit = new Date();
  dateLimit.setDate(dateLimit.getDate() + jours);
  return await db
    .select()
    .from(contrats)
    .where(and(eq(contrats.statut, "actif"), lte(contrats.dateFin, dateLimit)))
    .orderBy(contrats.dateFin);
}

// ============= PIECES =============
export async function createCategoriePiece(categorie: InsertCategoriePiece) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(categoriesPieces).values(categorie);
}

export async function getAllCategoriesPieces() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categoriesPieces).orderBy(categoriesPieces.nom);
}

export async function createPiece(piece: InsertPiece) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(pieces).values(piece);
}

export async function getAllPieces() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(pieces).where(eq(pieces.actif, true)).orderBy(pieces.nom);
}

export async function getPieceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(pieces).where(eq(pieces.id, id)).limit(1);
  return result[0];
}

export async function updatePiece(id: number, data: Partial<InsertPiece>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(pieces).set(data).where(eq(pieces.id, id));
}

export async function getPiecesStockFaible() {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(pieces)
    .where(and(eq(pieces.actif, true), sql`${pieces.stockActuel} <= ${pieces.seuilAlerte}`))
    .orderBy(pieces.nom);
}

// ============= MOUVEMENTS STOCK =============
export async function createMouvementStock(mouvement: InsertMouvementStock) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Mettre à jour le stock de la pièce
  const piece = await getPieceById(mouvement.pieceId);
  if (piece) {
    let newStock = piece.stockActuel || 0;
    if (mouvement.type === "entree") {
      newStock += mouvement.quantite;
    } else if (mouvement.type === "sortie") {
      newStock -= mouvement.quantite;
    } else if (mouvement.type === "ajustement") {
      newStock = mouvement.quantite;
    }
    await updatePiece(mouvement.pieceId, { stockActuel: newStock });
  }
  
  return await db.insert(mouvementsStock).values(mouvement);
}

export async function getMouvementsByPiece(pieceId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(mouvementsStock).where(eq(mouvementsStock.pieceId, pieceId)).orderBy(desc(mouvementsStock.dateMouvement)).limit(limit);
}

export async function getMouvementsStock(dateDebut?: Date, dateFin?: Date) {
  const db = await getDb();
  if (!db) return [];
  
  let query = db.select().from(mouvementsStock);
  
  if (dateDebut && dateFin) {
    query = query.where(and(gte(mouvementsStock.dateMouvement, dateDebut), lte(mouvementsStock.dateMouvement, dateFin))) as any;
  }
  
  return await query.orderBy(desc(mouvementsStock.dateMouvement)).limit(100);
}

// ============= COMMANDES ACHAT =============
export async function createCommandeAchat(commande: InsertCommandeAchat) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(commandesAchat).values(commande);
}

export async function getAllCommandesAchat() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(commandesAchat).orderBy(desc(commandesAchat.dateCommande));
}

export async function getCommandeAchatById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(commandesAchat).where(eq(commandesAchat.id, id)).limit(1);
  return result[0];
}

export async function updateCommandeAchat(id: number, data: Partial<InsertCommandeAchat>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(commandesAchat).set(data).where(eq(commandesAchat.id, id));
}

export async function createLigneCommande(ligne: InsertLigneCommande) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(lignesCommande).values(ligne);
}

export async function getLignesCommande(commandeId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(lignesCommande).where(eq(lignesCommande.commandeId, commandeId));
}

// ============= DOCUMENTS =============
export async function createDocument(document: InsertDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(documents).values(document);
}

export async function getDocumentsByEquipement(equipementId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(documents).where(eq(documents.equipementId, equipementId)).orderBy(desc(documents.createdAt));
}

export async function getDocumentsByOT(ordreTravailId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(documents).where(eq(documents.ordreTravailId, ordreTravailId)).orderBy(desc(documents.createdAt));
}

// ============= NOTIFICATIONS =============
export async function createNotification(notification: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(notifications).values(notification);
}

export async function getNotificationsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(50);
}

export async function markNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(notifications).set({ lue: true }).where(eq(notifications.id, id));
}

// ============= STATISTIQUES & KPI =============
export async function getStatistiquesGenerales() {
  const db = await getDb();
  if (!db) return null;

  const [
    totalEquipements,
    equipementsOperationnels,
    equipementsEnPanne,
    totalOT,
    otEnCours,
    otTermines,
    totalDemandes,
    demandesEnAttente,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(equipements).where(eq(equipements.actif, true)),
    db.select({ count: sql<number>`count(*)` }).from(equipements).where(and(eq(equipements.actif, true), eq(equipements.statut, "operationnel"))),
    db.select({ count: sql<number>`count(*)` }).from(equipements).where(and(eq(equipements.actif, true), eq(equipements.statut, "en_panne"))),
    db.select({ count: sql<number>`count(*)` }).from(ordresTravail),
    db.select({ count: sql<number>`count(*)` }).from(ordresTravail).where(eq(ordresTravail.statut, "en_cours")),
    db.select({ count: sql<number>`count(*)` }).from(ordresTravail).where(eq(ordresTravail.statut, "termine")),
    db.select({ count: sql<number>`count(*)` }).from(demandesIntervention),
    db.select({ count: sql<number>`count(*)` }).from(demandesIntervention).where(eq(demandesIntervention.statut, "en_attente")),
  ]);

  return {
    totalEquipements: totalEquipements[0]?.count || 0,
    equipementsOperationnels: equipementsOperationnels[0]?.count || 0,
    equipementsEnPanne: equipementsEnPanne[0]?.count || 0,
    totalOT: totalOT[0]?.count || 0,
    otEnCours: otEnCours[0]?.count || 0,
    otTermines: otTermines[0]?.count || 0,
    totalDemandes: totalDemandes[0]?.count || 0,
    demandesEnAttente: demandesEnAttente[0]?.count || 0,
  };
}

export async function getCoutMaintenanceParEquipement(equipementId: number) {
  const db = await getDb();
  if (!db) return null;

  const ots = await db.select().from(ordresTravail).where(eq(ordresTravail.equipementId, equipementId));
  
  const coutTotal = ots.reduce((sum, ot) => sum + (ot.coutReel || ot.coutEstime || 0), 0);
  const nombreInterventions = ots.length;

  return {
    equipementId,
    coutTotal,
    nombreInterventions,
    coutMoyen: nombreInterventions > 0 ? coutTotal / nombreInterventions : 0,
  };
}

export async function getKPIMaintenance(dateDebut: Date, dateFin: Date) {
  const db = await getDb();
  if (!db) return null;

  const ots = await db
    .select()
    .from(ordresTravail)
    .where(and(gte(ordresTravail.dateDebut, dateDebut), lte(ordresTravail.dateFin, dateFin)));

  const otsCorrectives = ots.filter((ot) => ot.type === "corrective");
  const otsPreventives = ots.filter((ot) => ot.type === "preventive");
  const otsPredictives = ots.filter((ot) => ot.type === "predictive");

  const coutTotal = ots.reduce((sum, ot) => sum + (ot.coutReel || 0), 0);
  const dureeTotal = ots.reduce((sum, ot) => sum + (ot.dureeReelle || 0), 0);

  return {
    nombreOT: ots.length,
    nombreCorrectives: otsCorrectives.length,
    nombrePreventives: otsPreventives.length,
    nombrePredictives: otsPredictives.length,
    tauxPreventif: ots.length > 0 ? ((otsPreventives.length + otsPredictives.length) / ots.length) * 100 : 0,
    coutTotal,
    coutMoyen: ots.length > 0 ? coutTotal / ots.length : 0,
    dureeMoyenne: ots.length > 0 ? dureeTotal / ots.length : 0,
  };
}

