import { drizzle } from "drizzle-orm/mysql2";
import { equipements } from "../drizzle/schema";
import { eq } from "drizzle-orm";

const db = drizzle(process.env.DATABASE_URL!);

async function addGPSPositions() {
  console.log("🗺️ Ajout des positions GPS aux équipements...");

  // Positions GPS pour les autocars CTM (simulées sur différentes routes du Maroc)
  const gpsData = [
    {
      id: 1,
      latitude: "33.5731", // Casablanca
      longitude: "-7.5898",
    },
    {
      id: 2,
      latitude: "34.0209", // Rabat
      longitude: "-6.8416",
    },
    {
      id: 3,
      latitude: "31.6295", // Marrakech
      longitude: "-7.9811",
    },
    {
      id: 4,
      latitude: "34.0181", // Fès
      longitude: "-5.0078",
    },
    {
      id: 5,
      latitude: "35.7595", // Tanger
      longitude: "-5.8340",
    },
    {
      id: 6,
      latitude: "30.4278", // Agadir
      longitude: "-9.5981",
    },
  ];

  for (const data of gpsData) {
    try {
      await db
        .update(equipements)
        .set({
          latitude: data.latitude,
          longitude: data.longitude,
        })
        .where(eq(equipements.id, data.id));
      console.log(`✅ Position GPS ajoutée pour équipement ID ${data.id}`);
    } catch (error: any) {
      console.error(`❌ Erreur pour équipement ID ${data.id}:`, error.message);
    }
  }

  console.log("\n✅ Positions GPS ajoutées avec succès!");
}

addGPSPositions()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Erreur:", error);
    process.exit(1);
  });

