import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { notifyStockFaible, checkStockLevelsAndNotify } from "./stockAlerts";
import { calculerCMP, calculerValorisationTotale, getHistoriquePrix } from "./valorisationStock";

export const appRouter = router({
  system: systemRouter,

  // ============= ALERTES STOCK =============
  stockAlerts: router({
    checkAndNotify: protectedProcedure.mutation(async () => {
      const pieces = await checkStockLevelsAndNotify();
      return {
        success: true,
        count: pieces?.length || 0,
        pieces: pieces || [],
      };
    }),
  }),

  // ============= VALORISATION STOCK =============
  valorisationStock: router({
    getTotal: protectedProcedure.query(async () => {
      return await calculerValorisationTotale();
    }),
    getHistoriquePrix: protectedProcedure
      .input(z.object({ pieceId: z.number() }))
      .query(async ({ input }) => {
        return await getHistoriquePrix(input.pieceId);
      }),
  }),

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============= SITES =============
  sites: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllSites();
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getSiteById(input.id);
    }),
    create: protectedProcedure
      .input(
        z.object({
          code: z.string(),
          nom: z.string(),
          adresse: z.string().optional(),
          ville: z.string().optional(),
          codePostal: z.string().optional(),
          pays: z.string().optional(),
          latitude: z.string().optional(),
          longitude: z.string().optional(),
          responsableId: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createSite(input);
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          data: z.object({
            nom: z.string().optional(),
            adresse: z.string().optional(),
            ville: z.string().optional(),
            codePostal: z.string().optional(),
            pays: z.string().optional(),
            latitude: z.string().optional(),
            longitude: z.string().optional(),
            responsableId: z.number().optional(),
            actif: z.boolean().optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updateSite(input.id, input.data);
      }),
  }),

  // ============= CATEGORIES EQUIPEMENT =============
  categoriesEquipement: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllCategoriesEquipement();
    }),
    getArborescence: protectedProcedure.query(async () => {
      return await db.getCategoriesEquipementArborescence();
    }),
    create: protectedProcedure
      .input(
        z.object({
          code: z.string(),
          nom: z.string(),
          description: z.string().optional(),
          parentId: z.number().optional(),
          niveau: z.number().default(0),
          ordre: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createCategorieEquipement(input);
      }),
  }),

  // ============= EQUIPEMENTS =============
  equipements: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllEquipements();
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getEquipementById(input.id);
    }),
    getByCategorie: protectedProcedure.input(z.object({ categorieId: z.number() })).query(async ({ input }) => {
      return await db.getEquipementsByCategorie(input.categorieId);
    }),
    getBySite: protectedProcedure.input(z.object({ siteId: z.number() })).query(async ({ input }) => {
      return await db.getEquipementsBySite(input.siteId);
    }),
    search: protectedProcedure.input(z.object({ searchTerm: z.string() })).query(async ({ input }) => {
      return await db.searchEquipements(input.searchTerm);
    }),
    create: protectedProcedure
      .input(
        z.object({
          code: z.string(),
          nom: z.string(),
          description: z.string().optional(),
          categorieId: z.number(),
          siteId: z.number(),
          fabricant: z.string().optional(),
          modele: z.string().optional(),
          numeroSerie: z.string().optional(),
          dateAcquisition: z.date().optional(),
          dateMiseEnService: z.date().optional(),
          valeurAcquisition: z.number().optional(),
          dureeVieEstimee: z.number().optional(),
          statut: z.enum(["operationnel", "en_panne", "en_maintenance", "hors_service", "en_attente"]).optional(),
          criticite: z.enum(["faible", "moyenne", "haute", "critique"]).optional(),
          emplacement: z.string().optional(),
          qrCode: z.string().optional(),
          imageUrl: z.string().optional(),
          documentationUrl: z.string().optional(),
          bimModelId: z.string().optional(),
          latitude: z.string().optional(),
          longitude: z.string().optional(),
          parentId: z.number().optional(),
          compteurType: z.string().optional(),
          compteurValeur: z.number().optional(),
          compteurUnite: z.string().optional(),
          garantieFinDate: z.date().optional(),
          fournisseurId: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createEquipement(input);
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          data: z.object({
            nom: z.string().optional(),
            description: z.string().optional(),
            statut: z.enum(["operationnel", "en_panne", "en_maintenance", "hors_service", "en_attente"]).optional(),
            criticite: z.enum(["faible", "moyenne", "haute", "critique"]).optional(),
            emplacement: z.string().optional(),
            imageUrl: z.string().optional(),
            compteurValeur: z.number().optional(),
            actif: z.boolean().optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updateEquipement(input.id, input.data);
      }),
  }),

  // ============= CAPTEURS IoT =============
  capteurs: router({
    getByEquipement: protectedProcedure.input(z.object({ equipementId: z.number() })).query(async ({ input }) => {
      return await db.getCapteursByEquipement(input.equipementId);
    }),
    create: protectedProcedure
      .input(
        z.object({
          code: z.string(),
          nom: z.string(),
          equipementId: z.number(),
          type: z.string(),
          unite: z.string().optional(),
          seuilMin: z.string().optional(),
          seuilMax: z.string().optional(),
          seuilAlerte: z.string().optional(),
          frequenceMesure: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createCapteur(input);
      }),
    getMesures: protectedProcedure
      .input(z.object({ capteurId: z.number(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getMesuresCapteur(input.capteurId, input.limit);
      }),
    addMesure: protectedProcedure
      .input(
        z.object({
          capteurId: z.number(),
          valeur: z.string(),
          timestamp: z.date().optional(),
          anomalie: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createMesureCapteur(input);
      }),
  }),

  // ============= DEMANDES INTERVENTION =============
  demandes: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllDemandesIntervention();
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getDemandeById(input.id);
    }),
    getByStatut: protectedProcedure.input(z.object({ statut: z.string() })).query(async ({ input }) => {
      return await db.getDemandesByStatut(input.statut);
    }),
    create: protectedProcedure
      .input(
        z.object({
          numero: z.string(),
          titre: z.string(),
          description: z.string().optional(),
          equipementId: z.number().optional(),
          siteId: z.number(),
          demandeurId: z.number(),
          priorite: z.enum(["basse", "normale", "haute", "urgente"]).optional(),
          dateEcheance: z.date().optional(),
          imageUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createDemandeIntervention(input);
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          data: z.object({
            statut: z.enum(["nouvelle", "en_attente", "assignee", "en_cours", "terminee", "annulee"]).optional(),
            priorite: z.enum(["basse", "normale", "haute", "urgente"]).optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updateDemandeIntervention(input.id, input.data);
      }),
  }),

  // ============= ORDRES DE TRAVAIL =============
  ordresTravail: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllOrdresTravail();
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getOrdreTravailById(input.id);
    }),
    getByTechnicien: protectedProcedure.input(z.object({ technicienId: z.number() })).query(async ({ input }) => {
      return await db.getOrdresTravailByTechnicien(input.technicienId);
    }),
    getByEquipement: protectedProcedure.input(z.object({ equipementId: z.number() })).query(async ({ input }) => {
      return await db.getOrdresTravailByEquipement(input.equipementId);
    }),
    getByType: protectedProcedure.input(z.object({ type: z.string() })).query(async ({ input }) => {
      return await db.getOrdresTravailByType(input.type);
    }),
    create: protectedProcedure
      .input(
        z.object({
          numero: z.string(),
          titre: z.string(),
          description: z.string().optional(),
          type: z.enum(["corrective", "preventive", "predictive", "ameliorative", "reglementaire"]),
          equipementId: z.number().optional(),
          siteId: z.number(),
          demandeId: z.number().optional(),
          priorite: z.enum(["basse", "normale", "haute", "urgente"]).optional(),
          technicienId: z.number().optional(),
          datePlanifiee: z.date().optional(),
          dureeEstimee: z.number().optional(),
          coutEstime: z.number().optional(),
          instructions: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createOrdreTravail(input);
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          data: z.object({
            statut: z.enum(["planifie", "en_attente", "en_cours", "suspendu", "termine", "annule"]).optional(),
            technicienId: z.number().optional(),
            dateDebut: z.date().optional(),
            dateFin: z.date().optional(),
            dureeReelle: z.number().optional(),
            coutReel: z.number().optional(),
            compteurDebut: z.number().optional(),
            compteurFin: z.number().optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updateOrdreTravail(input.id, input.data);
      }),
  }),

  // ============= INTERVENTIONS =============
  interventions: router({
    getByOT: protectedProcedure.input(z.object({ ordreTravailId: z.number() })).query(async ({ input }) => {
      return await db.getInterventionsByOT(input.ordreTravailId);
    }),
    getByTechnicien: protectedProcedure.input(z.object({ technicienId: z.number() })).query(async ({ input }) => {
      return await db.getInterventionsByTechnicien(input.technicienId);
    }),
    create: protectedProcedure
      .input(
        z.object({
          ordreTravailId: z.number(),
          technicienId: z.number(),
          dateDebut: z.date(),
          dateFin: z.date().optional(),
          duree: z.number().optional(),
          travailEffectue: z.string().optional(),
          observations: z.string().optional(),
          problemeResolu: z.boolean().optional(),
          coutMainOeuvre: z.number().optional(),
          coutPieces: z.number().optional(),
          coutTotal: z.number().optional(),
          signatureUrl: z.string().optional(),
          photosUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createIntervention(input);
      }),
  }),

  // ============= PLANS MAINTENANCE =============
  plansMaintenance: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllPlansMaintenance();
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getPlanMaintenanceById(input.id);
    }),
    getByEquipement: protectedProcedure.input(z.object({ equipementId: z.number() })).query(async ({ input }) => {
      return await db.getPlansByEquipement(input.equipementId);
    }),
    create: protectedProcedure
      .input(
        z.object({
          code: z.string(),
          nom: z.string(),
          description: z.string().optional(),
          equipementId: z.number().optional(),
          categorieId: z.number().optional(),
          type: z.enum(["calendaire", "compteur", "conditionnel"]),
          frequence: z.number().optional(),
          uniteFrequence: z.enum(["jours", "semaines", "mois", "annees", "heures", "kilometres"]).optional(),
          seuilCompteur: z.number().optional(),
          tachesJson: z.string().optional(),
          dureeEstimee: z.number().optional(),
          prochaineDatePrevue: z.date().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createPlanMaintenance(input);
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          data: z.object({
            actif: z.boolean().optional(),
            prochaineDatePrevue: z.date().optional(),
            derniereDateExecution: z.date().optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updatePlanMaintenance(input.id, input.data);
      }),
  }),

  // ============= FOURNISSEURS =============
  fournisseurs: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllFournisseurs();
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getFournisseurById(input.id);
    }),
    create: protectedProcedure
      .input(
        z.object({
          code: z.string(),
          nom: z.string(),
          type: z.enum(["pieces", "service", "mixte"]),
          adresse: z.string().optional(),
          ville: z.string().optional(),
          codePostal: z.string().optional(),
          pays: z.string().optional(),
          telephone: z.string().optional(),
          email: z.string().optional(),
          siteWeb: z.string().optional(),
          contactPrincipal: z.string().optional(),
          delaiLivraison: z.number().optional(),
          conditionsPaiement: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createFournisseur(input);
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          data: z.object({
            nom: z.string().optional(),
            telephone: z.string().optional(),
            email: z.string().optional(),
            actif: z.boolean().optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updateFournisseur(input.id, input.data);
      }),
  }),

  // ============= CONTRATS =============
  contrats: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllContrats();
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getContratById(input.id);
    }),
    getActifs: protectedProcedure.query(async () => {
      return await db.getContratsActifs();
    }),
    getExpirantBientot: protectedProcedure.input(z.object({ jours: z.number().optional() })).query(async ({ input }) => {
      return await db.getContratsExpirantBientot(input.jours);
    }),
    create: protectedProcedure
      .input(
        z.object({
          numero: z.string(),
          nom: z.string(),
          type: z.enum(["garantie", "maintenance", "service", "location"]),
          fournisseurId: z.number(),
          equipementId: z.number().optional(),
          dateDebut: z.date(),
          dateFin: z.date(),
          montant: z.number().optional(),
          devise: z.string().optional(),
          frequencePaiement: z.string().optional(),
          sla: z.string().optional(),
          description: z.string().optional(),
          documentUrl: z.string().optional(),
          alerteRenouvellement: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createContrat(input);
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          data: z.object({
            statut: z.enum(["actif", "expire", "resilie", "en_attente"]).optional(),
            dateFin: z.date().optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updateContrat(input.id, input.data);
      }),
  }),

  // ============= PIECES =============
  pieces: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllPieces();
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getPieceById(input.id);
    }),
    getStockFaible: protectedProcedure.query(async () => {
      return await db.getPiecesStockFaible();
    }),
    create: protectedProcedure
      .input(
        z.object({
          code: z.string(),
          nom: z.string(),
          description: z.string().optional(),
          categorieId: z.number(),
          type: z.enum(["piece_rechange", "consommable", "epi", "outillage"]),
          unite: z.string().optional(),
          prixUnitaire: z.number().optional(),
          stockMin: z.number().optional(),
          stockMax: z.number().optional(),
          stockActuel: z.number().optional(),
          seuilAlerte: z.number().optional(),
          fournisseurId: z.number().optional(),
          reference: z.string().optional(),
          emplacement: z.string().optional(),
          imageUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createPiece(input);
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          data: z.object({
            stockActuel: z.number().optional(),
            prixUnitaire: z.number().optional(),
            emplacement: z.string().optional(),
            actif: z.boolean().optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updatePiece(input.id, input.data);
      }),
  }),

  categoriesPieces: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllCategoriesPieces();
    }),
    create: protectedProcedure
      .input(
        z.object({
          code: z.string(),
          nom: z.string(),
          description: z.string().optional(),
          parentId: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createCategoriePiece(input);
      }),
  }),

  // ============= MOUVEMENTS STOCK =============
  mouvementsStock: router({
    getByPiece: protectedProcedure.input(z.object({ pieceId: z.number(), limit: z.number().optional() })).query(async ({ input }) => {
      return await db.getMouvementsByPiece(input.pieceId, input.limit);
    }),
    getAll: protectedProcedure
      .input(
        z.object({
          dateDebut: z.date().optional(),
          dateFin: z.date().optional(),
        })
      )
      .query(async ({ input }) => {
        return await db.getMouvementsStock(input.dateDebut, input.dateFin);
      }),
    create: protectedProcedure
      .input(
        z.object({
          pieceId: z.number(),
          type: z.enum(["entree", "sortie", "ajustement", "transfert"]),
          quantite: z.number(),
          prixUnitaire: z.number().optional(),
          motif: z.string().optional(),
          ordreTravailId: z.number().optional(),
          utilisateurId: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        // Si c'est une entrée avec prix, calculer le CMP
        if (input.type === "entree" && input.prixUnitaire) {
          try {
            await calculerCMP(input.pieceId, input.quantite, input.prixUnitaire);
          } catch (err) {
            console.error("[CMP] Erreur calcul CMP:", err);
          }
        }
        
        const result = await db.createMouvementStock(input);
        
        // Vérifier le niveau de stock après le mouvement
        const piece = await db.getPieceById(input.pieceId);
        if (piece && piece.stockActuel !== null && piece.seuilAlerte !== null) {
          if (piece.stockActuel <= piece.seuilAlerte) {
            // Envoyer une notification asynchrone (ne pas bloquer)
            notifyStockFaible(
              piece.id,
              piece.nom,
              piece.stockActuel,
              piece.seuilAlerte,
              piece.unite || "unités"
            ).catch(err => console.error("[StockAlert] Erreur notification:", err));
          }
        }
        
        return result;
      }),
    
    ajusterCMP: protectedProcedure
      .input(
        z.object({
          pieceId: z.number(),
          nouveauCMP: z.number(),
          motif: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Récupérer la pièce actuelle
        const piece = await db.getPieceById(input.pieceId);
        if (!piece) {
          throw new Error("Pièce non trouvée");
        }

        const ancienCMP = piece.coutMoyenPondere || piece.prixUnitaire || 0;
        
        // Mettre à jour le CMP
        await db.updatePiece(input.pieceId, {
          coutMoyenPondere: input.nouveauCMP,
        });

        // Créer un mouvement d'ajustement pour tracer la modification
        const mouvement = await db.createMouvementStock({
          pieceId: input.pieceId,
          type: "ajustement",
          quantite: 0,
          prixUnitaire: input.nouveauCMP,
          motif: `Ajustement CMP: ${(ancienCMP / 100).toFixed(2)} → ${(input.nouveauCMP / 100).toFixed(2)} MAD. ${input.motif}`,
          utilisateurId: ctx.user?.id || 1,
        });

        return {
          success: true,
          ancienCMP,
          nouveauCMP: input.nouveauCMP,
          mouvement,
        };
      }),
  }),

  // ============= COMMANDES ACHAT =============
  commandesAchat: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllCommandesAchat();
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getCommandeAchatById(input.id);
    }),
    getLignes: protectedProcedure.input(z.object({ commandeId: z.number() })).query(async ({ input }) => {
      return await db.getLignesCommande(input.commandeId);
    }),
    create: protectedProcedure
      .input(
        z.object({
          numero: z.string(),
          fournisseurId: z.number(),
          dateLivraisonPrevue: z.date().optional(),
          notes: z.string().optional(),
          createdBy: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createCommandeAchat(input);
      }),
    addLigne: protectedProcedure
      .input(
        z.object({
          commandeId: z.number(),
          pieceId: z.number(),
          quantite: z.number(),
          prixUnitaire: z.number(),
          montantTotal: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createLigneCommande(input);
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          data: z.object({
            statut: z.enum(["brouillon", "validee", "envoyee", "recue", "annulee"]).optional(),
            dateLivraisonReelle: z.date().optional(),
            montantTotal: z.number().optional(),
          }),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updateCommandeAchat(input.id, input.data);
      }),
  }),

  // ============= DOCUMENTS =============
  documents: router({
    getByEquipement: protectedProcedure.input(z.object({ equipementId: z.number() })).query(async ({ input }) => {
      return await db.getDocumentsByEquipement(input.equipementId);
    }),
    getByOT: protectedProcedure.input(z.object({ ordreTravailId: z.number() })).query(async ({ input }) => {
      return await db.getDocumentsByOT(input.ordreTravailId);
    }),
    create: protectedProcedure
      .input(
        z.object({
          nom: z.string(),
          type: z.enum(["manuel", "plan", "certificat", "rapport", "photo", "autre"]),
          description: z.string().optional(),
          fileUrl: z.string(),
          fileKey: z.string(),
          mimeType: z.string().optional(),
          taille: z.number().optional(),
          equipementId: z.number().optional(),
          ordreTravailId: z.number().optional(),
          contratId: z.number().optional(),
          uploadedBy: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createDocument(input);
      }),
  }),

  // ============= NOTIFICATIONS =============
  notifications: router({
    getByUser: protectedProcedure.input(z.object({ userId: z.number() })).query(async ({ input }) => {
      return await db.getNotificationsByUser(input.userId);
    }),
    markAsRead: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      return await db.markNotificationAsRead(input.id);
    }),
    create: protectedProcedure
      .input(
        z.object({
          userId: z.number(),
          titre: z.string(),
          message: z.string().optional(),
          type: z.enum(["info", "alerte", "urgence", "maintenance", "stock"]),
          actionUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createNotification(input);
      }),
  }),

  // ============= STATISTIQUES & KPI =============
  statistiques: router({
    generales: protectedProcedure.query(async () => {
      return await db.getStatistiquesGenerales();
    }),
    coutParEquipement: protectedProcedure.input(z.object({ equipementId: z.number() })).query(async ({ input }) => {
      return await db.getCoutMaintenanceParEquipement(input.equipementId);
    }),
    kpiMaintenance: protectedProcedure
      .input(
        z.object({
          dateDebut: z.date(),
          dateFin: z.date(),
        })
      )
      .query(async ({ input }) => {
        return await db.getKPIMaintenance(input.dateDebut, input.dateFin);
      }),
  }),

  // ============= USERS =============
  users: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllUsers();
    }),
    getTechniciens: protectedProcedure.query(async () => {
      return await db.getTechniciens();
    }),
  }),
});

export type AppRouter = typeof appRouter;

