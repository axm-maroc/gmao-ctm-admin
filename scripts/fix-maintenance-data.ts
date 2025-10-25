import { drizzle } from "drizzle-orm/mysql2";
import { plansMaintenance, interventions, ordresTravail } from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

async function fixMaintenanceData() {
  console.log("🔧 Ajout des plans de maintenance...");

  // Plans de maintenance pour les autocars CTM
  const plans = [
    {
      code: "PREV-10K",
      nom: "Révision 10 000 km",
      description: "Révision périodique tous les 10 000 km : vidange, filtres, contrôles de sécurité",
      type: "compteur" as const,
      categorieEquipementId: 1, // Autocars
      frequence: 10000,
      uniteFrequence: "kilometres" as const,
      dureeEstimee: 4,
      actif: true,
    },
    {
      code: "PREV-30K",
      nom: "Révision 30 000 km",
      description: "Grande révision tous les 30 000 km : vidange complète, freins, suspension, climatisation",
      type: "compteur" as const,
      categorieEquipementId: 1,
      frequence: 30000,
      uniteFrequence: "kilometres" as const,
      dureeEstimee: 8,
      actif: true,
    },
    {
      code: "PREV-MENSUEL",
      nom: "Contrôle mensuel",
      description: "Contrôle mensuel de sécurité : pneumatiques, éclairage, niveaux, freins",
      type: "calendaire" as const,
      categorieEquipementId: 1,
      frequence: 1,
      uniteFrequence: "mois" as const,
      dureeEstimee: 2,
      actif: true,
    },
    {
      code: "PREV-TRIMESTRIEL",
      nom: "Contrôle trimestriel",
      description: "Contrôle technique trimestriel : système de freinage, direction, suspension",
      type: "calendaire" as const,
      categorieEquipementId: 1,
      frequence: 3,
      uniteFrequence: "mois" as const,
      dureeEstimee: 4,
      actif: true,
    },
    {
      code: "PREV-ANNUEL",
      nom: "Révision annuelle",
      description: "Révision annuelle complète : contrôle technique réglementaire, diagnostic électronique",
      type: "calendaire" as const,
      categorieEquipementId: 1,
      frequence: 12,
      uniteFrequence: "mois" as const,
      dureeEstimee: 16,
      actif: true,
    },
    {
      code: "PREV-CLIM",
      nom: "Maintenance climatisation",
      description: "Contrôle et maintenance du système de climatisation : recharge gaz, nettoyage filtres",
      type: "calendaire" as const,
      categorieEquipementId: 1,
      frequence: 6,
      uniteFrequence: "mois" as const,
      dureeEstimee: 3,
      actif: true,
    },
  ];

  for (const plan of plans) {
    await db.insert(plansMaintenance).values(plan);
    console.log(`✅ Plan créé: ${plan.nom}`);
  }

  console.log("\n🔧 Ajout d'interventions correctives pour l'analyse prédictive...");

  // Récupérer les équipements et ordres de travail existants
  const equipements = [
    { id: 1, nom: "Mercedes-Benz Tourismo" },
    { id: 2, nom: "Scania Touring" },
    { id: 3, nom: "Volvo 9700" },
    { id: 4, nom: "MAN Lion's Coach" },
    { id: 5, nom: "Iveco Magelys" },
    { id: 6, nom: "Setra ComfortClass" },
  ];

  // Ajouter des interventions correctives pour chaque équipement
  const interventionsData = [
    // Mercedes BUS-001
    {
      ordreTravailId: 2, // OT existant corrective
      equipementId: 1,
      dateDebut: new Date("2024-09-15"),
      dateFin: new Date("2024-09-15"),
      dureeReelle: 3,
      description: "Remplacement système de freinage défaillant",
      technicienId: 1,
      statut: "terminee" as const,
    },
    // Scania BUS-002 (déjà existant dans seed)
    // Volvo BUS-003
    {
      ordreTravailId: 3, // OT existant préventive
      equipementId: 3,
      dateDebut: new Date("2024-08-20"),
      dateFin: new Date("2024-08-20"),
      dureeReelle: 2,
      description: "Panne électrique - capteur défectueux",
      technicienId: 1,
      statut: "terminee" as const,
    },
    // MAN BUS-004
    {
      ordreTravailId: 4,
      equipementId: 4,
      dateDebut: new Date("2024-07-10"),
      dateFin: new Date("2024-07-10"),
      dureeReelle: 4,
      description: "Surchauffe moteur - remplacement thermostat",
      technicienId: 1,
      statut: "terminee" as const,
    },
    // Iveco BUS-005
    {
      ordreTravailId: 5,
      equipementId: 5,
      dateDebut: new Date("2024-06-25"),
      dateFin: new Date("2024-06-25"),
      dureeReelle: 5,
      description: "Problème de suspension - remplacement amortisseurs",
      technicienId: 1,
      statut: "terminee" as const,
    },
    // Setra BUS-006
    {
      ordreTravailId: 6,
      equipementId: 6,
      dateDebut: new Date("2024-05-30"),
      dateFin: new Date("2024-05-30"),
      dureeReelle: 3,
      description: "Fuite huile moteur - remplacement joint",
      technicienId: 1,
      statut: "terminee" as const,
    },
  ];

  for (const intervention of interventionsData) {
    try {
      await db.insert(interventions).values(intervention);
      console.log(`✅ Intervention ajoutée pour équipement ID ${intervention.equipementId}`);
    } catch (error: any) {
      if (error.message?.includes("Duplicate entry")) {
        console.log(`⚠️ Intervention déjà existante pour OT ${intervention.ordreTravailId}`);
      } else {
        console.error(`❌ Erreur: ${error.message}`);
      }
    }
  }

  console.log("\n✅ Données de maintenance corrigées avec succès!");
}

fixMaintenanceData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Erreur:", error);
    process.exit(1);
  });

