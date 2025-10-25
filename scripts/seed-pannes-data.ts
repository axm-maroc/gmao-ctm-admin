import { drizzle } from "drizzle-orm/mysql2";
import { ordresTravail } from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

async function seedPannesData() {
  console.log("🔧 Génération des données de pannes historiques...");

  // Données de pannes réalistes pour les autocars CTM
  const pannes = [
    // BUS-001 (Mercedes Travego) - 5 pannes sur 6 mois
    {
      numero: "OT-PANNE-101",
      titre: "Panne moteur - Surchauffe",
      type: "corrective",
      description: "Panne moteur - Surchauffe du système de refroidissement. Remplacement du thermostat et du liquide de refroidissement.",
      statut: "termine",
      priorite: "haute",
      equipementId: 1,
      siteId: 1,
      createdAt: new Date("2024-04-15"),
      dateDebut: new Date("2024-04-15"),
      dateFin: new Date("2024-04-16"),
    },
    {
      numero: "OT-PANNE-102",
      titre: "Problème électrique",
      type: "corrective",
      description: "Problème électrique - Court-circuit dans le système d'éclairage intérieur. Réparation du câblage.",
      statut: "termine",
      priorite: "normale",
      equipementId: 1,
      siteId: 1,
      createdAt: new Date("2024-05-20"),
      dateDebut: new Date("2024-05-20"),
      dateFin: new Date("2024-05-20"),
    },
    {
      numero: "OT-PANNE-103",
      titre: "Panne climatisation",
      type: "corrective",
      description: "Panne climatisation - Compresseur défaillant. Remplacement du compresseur.",
      statut: "termine",
      priorite: "normale",
      equipementId: 1,
      siteId: 1,
      createdAt: new Date("2024-07-10"),
      dateDebut: new Date("2024-07-10"),
      dateFin: new Date("2024-07-11"),
    },
    {
      numero: "OT-PANNE-104",
      titre: "Fuite d'huile moteur",
      type: "corrective",
      description: "Fuite d'huile moteur - Joint de carter défectueux. Remplacement du joint.",
      statut: "termine",
      priorite: "haute",
      equipementId: 1,
      siteId: 1,
      createdAt: new Date("2024-08-25"),
      dateDebut: new Date("2024-08-25"),
      dateFin: new Date("2024-08-26"),
    },
    {
      numero: "OT-PANNE-105",
      titre: "Problème de freinage",
      type: "corrective",
      description: "Problème de freinage - Usure excessive des plaquettes avant. Remplacement des plaquettes et disques.",
      statut: "en_cours",
      priorite: "urgente",
      equipementId: 1,
      siteId: 1,
      createdAt: new Date("2024-10-20"),
      dateDebut: new Date("2024-10-20"),
      dateFin: null,
    },

    // BUS-002 (Scania Touring) - 3 pannes
    {
      numero: "OT-PANNE-201",
      titre: "Panne turbo",
      type: "corrective",
      description: "Panne turbo - Perte de puissance. Remplacement du turbocompresseur.",
      statut: "termine",
      priorite: "haute",
      equipementId: 2,
      siteId: 2,
      createdAt: new Date("2024-05-05"),
      dateDebut: new Date("2024-05-05"),
      dateFin: new Date("2024-05-07"),
    },
    {
      numero: "OT-PANNE-202",
      titre: "Problème suspension",
      type: "corrective",
      description: "Problème suspension - Amortisseur arrière cassé. Remplacement des amortisseurs.",
      statut: "termine",
      priorite: "normale",
      equipementId: 2,
      siteId: 2,
      createdAt: new Date("2024-07-15"),
      dateDebut: new Date("2024-07-15"),
      dateFin: new Date("2024-07-16"),
    },
    {
      numero: "OT-PANNE-203",
      titre: "Panne alternateur",
      type: "corrective",
      description: "Panne alternateur - Batterie ne charge plus. Remplacement de l'alternateur.",
      statut: "termine",
      priorite: "haute",
      equipementId: 2,
      siteId: 2,
      createdAt: new Date("2024-09-10"),
      dateDebut: new Date("2024-09-10"),
      dateFin: new Date("2024-09-11"),
    },

    // BUS-003 (Volvo 9700) - 4 pannes
    {
      numero: "OT-PANNE-301",
      titre: "Problème transmission",
      type: "corrective",
      description: "Problème transmission - Boîte de vitesses qui patine. Révision complète de la transmission.",
      statut: "termine",
      priorite: "urgente",
      equipementId: 3,
      siteId: 3,
      createdAt: new Date("2024-04-20"),
      dateDebut: new Date("2024-04-20"),
      dateFin: new Date("2024-04-25"),
    },
    {
      numero: "OT-PANNE-302",
      titre: "Fuite liquide de frein",
      type: "corrective",
      description: "Fuite liquide de frein - Maître-cylindre défaillant. Remplacement et purge du circuit.",
      statut: "termine",
      priorite: "urgente",
      equipementId: 3,
      siteId: 3,
      createdAt: new Date("2024-06-12"),
      dateDebut: new Date("2024-06-12"),
      dateFin: new Date("2024-06-13"),
    },
    {
      numero: "OT-PANNE-303",
      titre: "Panne système ABS",
      type: "corrective",
      description: "Panne système ABS - Capteur de roue défectueux. Remplacement du capteur.",
      statut: "termine",
      priorite: "haute",
      equipementId: 3,
      siteId: 3,
      createdAt: new Date("2024-08-05"),
      dateDebut: new Date("2024-08-05"),
      dateFin: new Date("2024-08-06"),
    },
    {
      numero: "OT-PANNE-304",
      titre: "Problème direction assistée",
      type: "corrective",
      description: "Problème direction assistée - Pompe hydraulique bruyante. Remplacement de la pompe.",
      statut: "planifie",
      priorite: "normale",
      equipementId: 3,
      siteId: 3,
      createdAt: new Date("2024-10-22"),
      dateDebut: new Date("2024-10-25"),
      dateFin: null,
    },

    // BUS-004 (Iveco Magelys) - 2 pannes
    {
      numero: "OT-PANNE-401",
      titre: "Panne injecteurs",
      type: "corrective",
      description: "Panne injecteurs - Moteur qui broute. Nettoyage et remplacement de 2 injecteurs.",
      statut: "termine",
      priorite: "haute",
      equipementId: 4,
      siteId: 4,
      createdAt: new Date("2024-06-20"),
      dateDebut: new Date("2024-06-20"),
      dateFin: new Date("2024-06-22"),
    },
    {
      numero: "OT-PANNE-402",
      titre: "Problème pneumatique",
      type: "corrective",
      description: "Problème pneumatique - Fuite d'air dans le circuit de suspension. Réparation des flexibles.",
      statut: "termine",
      priorite: "normale",
      equipementId: 4,
      siteId: 4,
      createdAt: new Date("2024-09-15"),
      dateDebut: new Date("2024-09-15"),
      dateFin: new Date("2024-09-16"),
    },
  ];

  for (const panne of pannes) {
    await db.insert(ordresTravail).values(panne);
    console.log(`✅ Panne créée: ${panne.numero} - ${panne.description.substring(0, 50)}...`);
  }

  console.log(`\n✅ ${pannes.length} pannes historiques créées avec succès !`);
  console.log("\n📊 Répartition:");
  console.log("   - BUS-001 (Mercedes): 5 pannes");
  console.log("   - BUS-002 (Scania): 3 pannes");
  console.log("   - BUS-003 (Volvo): 4 pannes");
  console.log("   - BUS-004 (Iveco): 2 pannes");
}

seedPannesData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Erreur:", error);
    process.exit(1);
  });

