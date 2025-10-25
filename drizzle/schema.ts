import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, index } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "technicien", "gestionnaire"]).default("user").notNull(),
  phone: varchar("phone", { length: 20 }),
  specialite: varchar("specialite", { length: 255 }),
  disponible: boolean("disponible").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
}, (table) => ({
  roleIdx: index("role_idx").on(table.role),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Sites / Localisations
 */
export const sites = mysqlTable("sites", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  nom: varchar("nom", { length: 255 }).notNull(),
  adresse: text("adresse"),
  ville: varchar("ville", { length: 100 }),
  codePostal: varchar("codePostal", { length: 20 }),
  pays: varchar("pays", { length: 100 }),
  latitude: varchar("latitude", { length: 50 }),
  longitude: varchar("longitude", { length: 50 }),
  responsableId: int("responsableId"),
  actif: boolean("actif").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  codeIdx: index("code_idx").on(table.code),
}));

export type Site = typeof sites.$inferSelect;
export type InsertSite = typeof sites.$inferInsert;

/**
 * Catégories d'équipements (arborescence)
 */
export const categoriesEquipement = mysqlTable("categoriesEquipement", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  nom: varchar("nom", { length: 255 }).notNull(),
  description: text("description"),
  parentId: int("parentId"),
  niveau: int("niveau").default(0).notNull(),
  ordre: int("ordre").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  parentIdx: index("parent_idx").on(table.parentId),
}));

export type CategorieEquipement = typeof categoriesEquipement.$inferSelect;
export type InsertCategorieEquipement = typeof categoriesEquipement.$inferInsert;

/**
 * Équipements / Actifs
 */
export const equipements = mysqlTable("equipements", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  nom: varchar("nom", { length: 255 }).notNull(),
  description: text("description"),
  categorieId: int("categorieId").notNull(),
  siteId: int("siteId").notNull(),
  fabricant: varchar("fabricant", { length: 255 }),
  modele: varchar("modele", { length: 255 }),
  numeroSerie: varchar("numeroSerie", { length: 255 }),
  dateAcquisition: timestamp("dateAcquisition"),
  dateMiseEnService: timestamp("dateMiseEnService"),
  valeurAcquisition: int("valeurAcquisition"),
  dureeVieEstimee: int("dureeVieEstimee"),
  statut: mysqlEnum("statut", ["operationnel", "en_panne", "en_maintenance", "hors_service", "en_attente"]).default("operationnel").notNull(),
  criticite: mysqlEnum("criticite", ["faible", "moyenne", "haute", "critique"]).default("moyenne").notNull(),
  emplacement: text("emplacement"),
  qrCode: varchar("qrCode", { length: 255 }),
  imageUrl: text("imageUrl"),
  documentationUrl: text("documentationUrl"),
  bimModelId: varchar("bimModelId", { length: 255 }),
  latitude: varchar("latitude", { length: 50 }),
  longitude: varchar("longitude", { length: 50 }),
  parentId: int("parentId"),
  compteurType: varchar("compteurType", { length: 50 }),
  compteurValeur: int("compteurValeur").default(0),
  compteurUnite: varchar("compteurUnite", { length: 20 }),
  garantieFinDate: timestamp("garantieFinDate"),
  fournisseurId: int("fournisseurId"),
  actif: boolean("actif").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  codeIdx: index("code_idx").on(table.code),
  categorieIdx: index("categorie_idx").on(table.categorieId),
  siteIdx: index("site_idx").on(table.siteId),
  statutIdx: index("statut_idx").on(table.statut),
  criticiteIdx: index("criticite_idx").on(table.criticite),
}));

export type Equipement = typeof equipements.$inferSelect;
export type InsertEquipement = typeof equipements.$inferInsert;

/**
 * Capteurs IoT pour maintenance prédictive
 */
export const capteurs = mysqlTable("capteurs", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  nom: varchar("nom", { length: 255 }).notNull(),
  equipementId: int("equipementId").notNull(),
  type: varchar("type", { length: 100 }).notNull(),
  unite: varchar("unite", { length: 50 }),
  seuilMin: varchar("seuilMin", { length: 50 }),
  seuilMax: varchar("seuilMax", { length: 50 }),
  seuilAlerte: varchar("seuilAlerte", { length: 50 }),
  frequenceMesure: int("frequenceMesure"),
  derniereMesure: varchar("derniereMesure", { length: 50 }),
  derniereMesureDate: timestamp("derniereMesureDate"),
  actif: boolean("actif").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  equipementIdx: index("equipement_idx").on(table.equipementId),
}));

export type Capteur = typeof capteurs.$inferSelect;
export type InsertCapteur = typeof capteurs.$inferInsert;

/**
 * Mesures des capteurs IoT
 */
export const mesuresCapteurs = mysqlTable("mesuresCapteurs", {
  id: int("id").autoincrement().primaryKey(),
  capteurId: int("capteurId").notNull(),
  valeur: varchar("valeur", { length: 50 }).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  anomalie: boolean("anomalie").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  capteurIdx: index("capteur_idx").on(table.capteurId),
  timestampIdx: index("timestamp_idx").on(table.timestamp),
}));

export type MesureCapteur = typeof mesuresCapteurs.$inferSelect;
export type InsertMesureCapteur = typeof mesuresCapteurs.$inferInsert;

/**
 * Demandes d'intervention
 */
export const demandesIntervention = mysqlTable("demandesIntervention", {
  id: int("id").autoincrement().primaryKey(),
  numero: varchar("numero", { length: 50 }).notNull().unique(),
  titre: varchar("titre", { length: 255 }).notNull(),
  description: text("description"),
  equipementId: int("equipementId"),
  siteId: int("siteId").notNull(),
  demandeurId: int("demandeurId").notNull(),
  priorite: mysqlEnum("priorite", ["basse", "normale", "haute", "urgente"]).default("normale").notNull(),
  statut: mysqlEnum("statut", ["nouvelle", "en_attente", "assignee", "en_cours", "terminee", "annulee"]).default("nouvelle").notNull(),
  dateDemande: timestamp("dateDemande").defaultNow().notNull(),
  dateEcheance: timestamp("dateEcheance"),
  imageUrl: text("imageUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  numeroIdx: index("numero_idx").on(table.numero),
  statutIdx: index("statut_idx").on(table.statut),
  prioriteIdx: index("priorite_idx").on(table.priorite),
}));

export type DemandeIntervention = typeof demandesIntervention.$inferSelect;
export type InsertDemandeIntervention = typeof demandesIntervention.$inferInsert;

/**
 * Ordres de travail (OT)
 */
export const ordresTravail = mysqlTable("ordresTravail", {
  id: int("id").autoincrement().primaryKey(),
  numero: varchar("numero", { length: 50 }).notNull().unique(),
  titre: varchar("titre", { length: 255 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["corrective", "preventive", "predictive", "ameliorative", "reglementaire"]).notNull(),
  equipementId: int("equipementId"),
  siteId: int("siteId").notNull(),
  demandeId: int("demandeId"),
  priorite: mysqlEnum("priorite", ["basse", "normale", "haute", "urgente"]).default("normale").notNull(),
  statut: mysqlEnum("statut", ["planifie", "en_attente", "en_cours", "suspendu", "termine", "annule"]).default("planifie").notNull(),
  technicienId: int("technicienId"),
  datePlanifiee: timestamp("datePlanifiee"),
  dateDebut: timestamp("dateDebut"),
  dateFin: timestamp("dateFin"),
  dureeEstimee: int("dureeEstimee"),
  dureeReelle: int("dureeReelle"),
  coutEstime: int("coutEstime"),
  coutReel: int("coutReel"),
  instructions: text("instructions"),
  compteurDebut: int("compteurDebut"),
  compteurFin: int("compteurFin"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  numeroIdx: index("numero_idx").on(table.numero),
  typeIdx: index("type_idx").on(table.type),
  statutIdx: index("statut_idx").on(table.statut),
  equipementIdx: index("equipement_idx").on(table.equipementId),
  technicienIdx: index("technicien_idx").on(table.technicienId),
}));

export type OrdreTravail = typeof ordresTravail.$inferSelect;
export type InsertOrdreTravail = typeof ordresTravail.$inferInsert;

/**
 * Interventions (compte-rendu d'exécution)
 */
export const interventions = mysqlTable("interventions", {
  id: int("id").autoincrement().primaryKey(),
  ordreTravailId: int("ordreTravailId").notNull(),
  technicienId: int("technicienId").notNull(),
  dateDebut: timestamp("dateDebut").notNull(),
  dateFin: timestamp("dateFin"),
  duree: int("duree"),
  travailEffectue: text("travailEffectue"),
  observations: text("observations"),
  problemeResolu: boolean("problemeResolu").default(true),
  coutMainOeuvre: int("coutMainOeuvre"),
  coutPieces: int("coutPieces"),
  coutTotal: int("coutTotal"),
  signatureUrl: text("signatureUrl"),
  photosUrl: text("photosUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  otIdx: index("ot_idx").on(table.ordreTravailId),
  technicienIdx: index("technicien_idx").on(table.technicienId),
}));

export type Intervention = typeof interventions.$inferSelect;
export type InsertIntervention = typeof interventions.$inferInsert;

/**
 * Plans de maintenance préventive
 */
export const plansMaintenance = mysqlTable("plansMaintenance", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  nom: varchar("nom", { length: 255 }).notNull(),
  description: text("description"),
  equipementId: int("equipementId"),
  categorieId: int("categorieId"),
  type: mysqlEnum("type", ["calendaire", "compteur", "conditionnel"]).notNull(),
  frequence: int("frequence"),
  uniteFrequence: mysqlEnum("uniteFrequence", ["jours", "semaines", "mois", "annees", "heures", "kilometres"]),
  seuilCompteur: int("seuilCompteur"),
  tachesJson: text("tachesJson"),
  dureeEstimee: int("dureeEstimee"),
  actif: boolean("actif").default(true).notNull(),
  prochaineDatePrevue: timestamp("prochaineDatePrevue"),
  derniereDateExecution: timestamp("derniereDateExecution"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  codeIdx: index("code_idx").on(table.code),
  equipementIdx: index("equipement_idx").on(table.equipementId),
}));

export type PlanMaintenance = typeof plansMaintenance.$inferSelect;
export type InsertPlanMaintenance = typeof plansMaintenance.$inferInsert;

/**
 * Fournisseurs
 */
export const fournisseurs = mysqlTable("fournisseurs", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  nom: varchar("nom", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["pieces", "service", "mixte"]).notNull(),
  adresse: text("adresse"),
  ville: varchar("ville", { length: 100 }),
  codePostal: varchar("codePostal", { length: 20 }),
  pays: varchar("pays", { length: 100 }),
  telephone: varchar("telephone", { length: 50 }),
  email: varchar("email", { length: 320 }),
  siteWeb: varchar("siteWeb", { length: 255 }),
  contactPrincipal: varchar("contactPrincipal", { length: 255 }),
  delaiLivraison: int("delaiLivraison"),
  conditionsPaiement: text("conditionsPaiement"),
  actif: boolean("actif").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  codeIdx: index("code_idx").on(table.code),
}));

export type Fournisseur = typeof fournisseurs.$inferSelect;
export type InsertFournisseur = typeof fournisseurs.$inferInsert;

/**
 * Contrats
 */
export const contrats = mysqlTable("contrats", {
  id: int("id").autoincrement().primaryKey(),
  numero: varchar("numero", { length: 50 }).notNull().unique(),
  nom: varchar("nom", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["garantie", "maintenance", "service", "location"]).notNull(),
  fournisseurId: int("fournisseurId").notNull(),
  equipementId: int("equipementId"),
  dateDebut: timestamp("dateDebut").notNull(),
  dateFin: timestamp("dateFin").notNull(),
  montant: int("montant"),
  devise: varchar("devise", { length: 10 }).default("EUR"),
  frequencePaiement: varchar("frequencePaiement", { length: 50 }),
  sla: text("sla"),
  description: text("description"),
  documentUrl: text("documentUrl"),
  statut: mysqlEnum("statut", ["actif", "expire", "resilie", "en_attente"]).default("actif").notNull(),
  alerteRenouvellement: int("alerteRenouvellement").default(30),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  numeroIdx: index("numero_idx").on(table.numero),
  fournisseurIdx: index("fournisseur_idx").on(table.fournisseurId),
  statutIdx: index("statut_idx").on(table.statut),
}));

export type Contrat = typeof contrats.$inferSelect;
export type InsertContrat = typeof contrats.$inferInsert;

/**
 * Catégories de pièces
 */
export const categoriesPieces = mysqlTable("categoriesPieces", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  nom: varchar("nom", { length: 255 }).notNull(),
  description: text("description"),
  parentId: int("parentId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CategoriePiece = typeof categoriesPieces.$inferSelect;
export type InsertCategoriePiece = typeof categoriesPieces.$inferInsert;

/**
 * Pièces de rechange et EPI
 */
export const pieces = mysqlTable("pieces", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  nom: varchar("nom", { length: 255 }).notNull(),
  description: text("description"),
  categorieId: int("categorieId").notNull(),
  type: mysqlEnum("type", ["piece_rechange", "consommable", "epi", "outillage"]).notNull(),
  unite: varchar("unite", { length: 50 }),
  prixUnitaire: int("prixUnitaire"),
  coutMoyenPondere: int("coutMoyenPondere"),
  stockMin: int("stockMin").default(0),
  stockMax: int("stockMax"),
  stockActuel: int("stockActuel").default(0),
  seuilAlerte: int("seuilAlerte"),
  fournisseurId: int("fournisseurId"),
  reference: varchar("reference", { length: 255 }),
  emplacement: varchar("emplacement", { length: 255 }),
  imageUrl: text("imageUrl"),
  actif: boolean("actif").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  codeIdx: index("code_idx").on(table.code),
  categorieIdx: index("categorie_idx").on(table.categorieId),
  typeIdx: index("type_idx").on(table.type),
}));

export type Piece = typeof pieces.$inferSelect;
export type InsertPiece = typeof pieces.$inferInsert;

/**
 * Mouvements de stock
 */
export const mouvementsStock = mysqlTable("mouvementsStock", {
  id: int("id").autoincrement().primaryKey(),
  pieceId: int("pieceId").notNull(),
  type: mysqlEnum("type", ["entree", "sortie", "ajustement", "transfert"]).notNull(),
  quantite: int("quantite").notNull(),
  prixUnitaire: int("prixUnitaire"),
  motif: text("motif"),
  ordreTravailId: int("ordreTravailId"),
  utilisateurId: int("utilisateurId").notNull(),
  dateMouvement: timestamp("dateMouvement").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  pieceIdx: index("piece_idx").on(table.pieceId),
  typeIdx: index("type_idx").on(table.type),
  dateIdx: index("date_idx").on(table.dateMouvement),
}));

export type MouvementStock = typeof mouvementsStock.$inferSelect;
export type InsertMouvementStock = typeof mouvementsStock.$inferInsert;

/**
 * Commandes d'achat
 */
export const commandesAchat = mysqlTable("commandesAchat", {
  id: int("id").autoincrement().primaryKey(),
  numero: varchar("numero", { length: 50 }).notNull().unique(),
  fournisseurId: int("fournisseurId").notNull(),
  dateCommande: timestamp("dateCommande").defaultNow().notNull(),
  dateLivraisonPrevue: timestamp("dateLivraisonPrevue"),
  dateLivraisonReelle: timestamp("dateLivraisonReelle"),
  statut: mysqlEnum("statut", ["brouillon", "validee", "envoyee", "recue", "annulee"]).default("brouillon").notNull(),
  montantTotal: int("montantTotal"),
  devise: varchar("devise", { length: 10 }).default("EUR"),
  notes: text("notes"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  numeroIdx: index("numero_idx").on(table.numero),
  fournisseurIdx: index("fournisseur_idx").on(table.fournisseurId),
  statutIdx: index("statut_idx").on(table.statut),
}));

export type CommandeAchat = typeof commandesAchat.$inferSelect;
export type InsertCommandeAchat = typeof commandesAchat.$inferInsert;

/**
 * Lignes de commande
 */
export const lignesCommande = mysqlTable("lignesCommande", {
  id: int("id").autoincrement().primaryKey(),
  commandeId: int("commandeId").notNull(),
  pieceId: int("pieceId").notNull(),
  quantite: int("quantite").notNull(),
  prixUnitaire: int("prixUnitaire").notNull(),
  montantTotal: int("montantTotal").notNull(),
  quantiteRecue: int("quantiteRecue").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  commandeIdx: index("commande_idx").on(table.commandeId),
}));

export type LigneCommande = typeof lignesCommande.$inferSelect;
export type InsertLigneCommande = typeof lignesCommande.$inferInsert;

/**
 * Documents (manuels, plans, certificats, etc.)
 */
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  nom: varchar("nom", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["manuel", "plan", "certificat", "rapport", "photo", "autre"]).notNull(),
  description: text("description"),
  fileUrl: text("fileUrl").notNull(),
  fileKey: varchar("fileKey", { length: 500 }).notNull(),
  mimeType: varchar("mimeType", { length: 100 }),
  taille: int("taille"),
  equipementId: int("equipementId"),
  ordreTravailId: int("ordreTravailId"),
  contratId: int("contratId"),
  uploadedBy: int("uploadedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  equipementIdx: index("equipement_idx").on(table.equipementId),
  otIdx: index("ot_idx").on(table.ordreTravailId),
}));

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

/**
 * Notifications
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  titre: varchar("titre", { length: 255 }).notNull(),
  message: text("message"),
  type: mysqlEnum("type", ["info", "alerte", "urgence", "maintenance", "stock"]).notNull(),
  lue: boolean("lue").default(false).notNull(),
  actionUrl: varchar("actionUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdx: index("user_idx").on(table.userId),
  lueIdx: index("lue_idx").on(table.lue),
}));

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

