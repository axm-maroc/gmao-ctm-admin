import { drizzle } from "drizzle-orm/mysql2";
import { eq } from "drizzle-orm";
import { ordresTravail } from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

async function addCoutsPannes() {
  console.log("💰 Ajout des coûts de réparation aux pannes...");

  // Coûts réalistes pour chaque panne en MAD (Dirham marocain)
  const couts = [
    { numero: "OT-PANNE-101", coutReel: 8500 }, // Panne moteur - Surchauffe
    { numero: "OT-PANNE-102", coutReel: 2300 }, // Problème électrique
    { numero: "OT-PANNE-103", coutReel: 12000 }, // Panne climatisation
    { numero: "OT-PANNE-104", coutReel: 1800 }, // Fuite d'huile moteur
    { numero: "OT-PANNE-105", coutReel: 6500 }, // Problème de freinage
    
    { numero: "OT-PANNE-201", coutReel: 15000 }, // Panne turbo
    { numero: "OT-PANNE-202", coutReel: 4200 }, // Problème suspension
    { numero: "OT-PANNE-203", coutReel: 3500 }, // Panne alternateur
    
    { numero: "OT-PANNE-301", coutReel: 25000 }, // Problème transmission
    { numero: "OT-PANNE-302", coutReel: 7800 }, // Fuite liquide de frein
    { numero: "OT-PANNE-303", coutReel: 2800 }, // Panne système ABS
    { numero: "OT-PANNE-304", coutReel: 5500 }, // Problème direction assistée
    
    { numero: "OT-PANNE-401", coutReel: 9200 }, // Panne injecteurs
    { numero: "OT-PANNE-402", coutReel: 3100 }, // Problème pneumatique
  ];

  for (const cout of couts) {
    await db
      .update(ordresTravail)
      .set({ coutReel: cout.coutReel })
      .where(eq(ordresTravail.numero, cout.numero));
    
    console.log(`✅ Coût ajouté: ${cout.numero} - ${cout.coutReel} MAD`);
  }

  console.log(`\n✅ ${couts.length} coûts de réparation ajoutés avec succès !`);
  
  // Calculer le coût total
  const coutTotal = couts.reduce((sum, c) => sum + c.coutReel, 0);
  console.log(`\n💰 Coût total des pannes: ${coutTotal.toLocaleString('fr-FR')} MAD`);
}

addCoutsPannes()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Erreur:", error);
    process.exit(1);
  });

