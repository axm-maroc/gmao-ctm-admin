import { drizzle } from "drizzle-orm/mysql2";
import { ordresTravail, demandesIntervention, equipements, users } from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

async function seedOperationsData() {
  console.log("🌱 Ajout des données opérationnelles CTM...");

  // Récupérer les équipements et utilisateurs existants
  const allEquipements = await db.select().from(equipements);
  const allUsers = await db.select().from(users);

  if (allEquipements.length === 0 || allUsers.length === 0) {
    console.error("❌ Veuillez d'abord exécuter le script seed-ctm-data.ts");
    process.exit(1);
  }

  const userId = allUsers[0].id;

  // Créer des demandes d'intervention
  console.log("📝 Création des demandes d'intervention...");
  
  const demandes = [
    {
      numero: "DEM-2024-001",
      titre: "Bruit anormal moteur",
      description: "Le chauffeur signale un bruit métallique au niveau du moteur lors de l'accélération",
      equipementId: allEquipements[0].id,
      siteId: 1,
      demandeurId: userId,
      priorite: "haute" as const,
      statut: "assignee" as const,
      dateCreation: new Date("2024-10-20"),
    },
    {
      numero: "DEM-2024-002",
      titre: "Climatisation défaillante",
      description: "La climatisation ne fonctionne plus dans la partie arrière du bus",
      equipementId: allEquipements[1].id,
      siteId: 2,
      demandeurId: userId,
      priorite: "normale" as const,
      statut: "en_cours" as const,
      dateCreation: new Date("2024-10-21"),
    },
    {
      numero: "DEM-2024-003",
      titre: "Fuite d'huile",
      description: "Présence de taches d'huile sous le véhicule après stationnement",
      equipementId: allEquipements[2].id,
      siteId: 3,
      demandeurId: userId,
      priorite: "urgente" as const,
      statut: "nouvelle" as const,
      dateCreation: new Date("2024-10-23"),
    },
    {
      numero: "DEM-2024-004",
      titre: "Essuie-glaces inefficaces",
      description: "Les balais d'essuie-glaces laissent des traces et doivent être remplacés",
      equipementId: allEquipements[3].id,
      siteId: 4,
      demandeurId: userId,
      priorite: "basse" as const,
      statut: "en_attente" as const,
      dateCreation: new Date("2024-10-19"),
    },
  ];

  for (const demande of demandes) {
    await db.insert(demandesIntervention).values(demande);
  }

  console.log(`✅ ${demandes.length} demandes créées`);

  // Créer des ordres de travail
  console.log("🔧 Création des ordres de travail...");

  const ordres = [
    {
      numero: "OT-2024-001",
      titre: "Révision 10 000 km - BUS-001",
      description: "Révision préventive: vidange moteur, remplacement filtres, contrôles généraux",
      type: "preventive" as const,
      equipementId: allEquipements[0].id,
      siteId: 1,
      priorite: "normale" as const,
      statut: "termine" as const,
      datePlanifiee: new Date("2024-10-15"),
      dateDebut: new Date("2024-10-15T08:00:00"),
      dateFin: new Date("2024-10-15T11:00:00"),
      dureeEstimee: 180,
      dureeReelle: 175,
      coutEstime: 2500,
      coutReel: 2450,
      technicienId: userId,
      instructions: "Suivre le plan de maintenance préventive PM-001",
    },
    {
      numero: "OT-2024-002",
      titre: "Réparation système de freinage - BUS-002",
      description: "Remplacement des plaquettes de frein avant et disques",
      type: "corrective" as const,
      equipementId: allEquipements[1].id,
      siteId: 2,
      priorite: "haute" as const,
      statut: "termine" as const,
      datePlanifiee: new Date("2024-10-10"),
      dateDebut: new Date("2024-10-10T09:00:00"),
      dateFin: new Date("2024-10-10T14:30:00"),
      dureeEstimee: 300,
      dureeReelle: 330,
      coutEstime: 4500,
      coutReel: 4850,
      technicienId: userId,
      instructions: "Vérifier l'usure des disques et remplacer si nécessaire",
    },
    {
      numero: "OT-2024-003",
      titre: "Révision 30 000 km - BUS-003",
      description: "Révision majeure: vidange, filtres, courroie distribution, contrôle suspension",
      type: "preventive" as const,
      equipementId: allEquipements[2].id,
      siteId: 3,
      priorite: "normale" as const,
      statut: "termine" as const,
      datePlanifiee: new Date("2024-10-12"),
      dateDebut: new Date("2024-10-12T08:00:00"),
      dateFin: new Date("2024-10-12T14:00:00"),
      dureeEstimee: 360,
      dureeReelle: 355,
      coutEstime: 5800,
      coutReel: 5650,
      technicienId: userId,
      instructions: "Révision complète selon plan PM-002",
    },
    {
      numero: "OT-2024-004",
      titre: "Remplacement pneumatiques - BUS-004",
      description: "Remplacement de 2 pneus arrière usés",
      type: "corrective" as const,
      equipementId: allEquipements[3].id,
      siteId: 4,
      priorite: "normale" as const,
      statut: "termine" as const,
      datePlanifiee: new Date("2024-10-08"),
      dateDebut: new Date("2024-10-08T10:00:00"),
      dateFin: new Date("2024-10-08T12:00:00"),
      dureeEstimee: 120,
      dureeReelle: 115,
      coutEstime: 6200,
      coutReel: 6200,
      technicienId: userId,
      instructions: "Utiliser des pneus Michelin 295/80R22.5",
    },
    {
      numero: "OT-2024-005",
      titre: "Contrôle technique annuel - BUS-005",
      description: "Contrôle technique réglementaire annuel",
      type: "reglementaire" as const,
      equipementId: allEquipements[4].id,
      siteId: 5,
      priorite: "haute" as const,
      statut: "termine" as const,
      datePlanifiee: new Date("2024-10-05"),
      dateDebut: new Date("2024-10-05T09:00:00"),
      dateFin: new Date("2024-10-05T11:00:00"),
      dureeEstimee: 120,
      dureeReelle: 125,
      coutEstime: 800,
      coutReel: 800,
      technicienId: userId,
      instructions: "Contrôle technique complet selon normes marocaines",
    },
    {
      numero: "OT-2024-006",
      titre: "Réparation climatisation - BUS-006",
      description: "Recharge gaz climatisation et remplacement filtre habitacle",
      type: "corrective" as const,
      equipementId: allEquipements[5].id,
      siteId: 1,
      priorite: "normale" as const,
      statut: "en_cours" as const,
      datePlanifiee: new Date("2024-10-24"),
      dateDebut: new Date("2024-10-24T08:00:00"),
      dureeEstimee: 90,
      coutEstime: 1200,
      technicienId: userId,
      instructions: "Vérifier l'étanchéité du circuit avant recharge",
    },
    {
      numero: "OT-2024-007",
      titre: "Diagnostic électronique - BUS-001",
      description: "Analyse prédictive suite à alertes capteurs moteur",
      type: "predictive" as const,
      equipementId: allEquipements[0].id,
      siteId: 1,
      priorite: "normale" as const,
      statut: "planifie" as const,
      datePlanifiee: new Date("2024-10-25"),
      dureeEstimee: 60,
      coutEstime: 500,
      technicienId: userId,
      instructions: "Connecter valise diagnostic et analyser codes défaut",
    },
    {
      numero: "OT-2024-008",
      titre: "Remplacement batterie - BUS-002",
      description: "Batterie faible détectée lors du diagnostic prédictif",
      type: "predictive" as const,
      equipementId: allEquipements[1].id,
      siteId: 2,
      priorite: "normale" as const,
      statut: "planifie" as const,
      datePlanifiee: new Date("2024-10-26"),
      dureeEstimee: 45,
      coutEstime: 1800,
      technicienId: userId,
      instructions: "Remplacer par batterie 12V 180Ah",
    },
  ];

  for (const ordre of ordres) {
    await db.insert(ordresTravail).values(ordre);
  }

  console.log(`✅ ${ordres.length} ordres de travail créés`);

  console.log("✅ Données opérationnelles ajoutées avec succès!");
}

seedOperationsData()
  .then(() => {
    console.log("🎉 Script terminé avec succès");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Erreur:", error);
    process.exit(1);
  });

