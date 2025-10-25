CREATE TABLE `capteurs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`equipementId` int NOT NULL,
	`type` varchar(100) NOT NULL,
	`unite` varchar(50),
	`seuilMin` varchar(50),
	`seuilMax` varchar(50),
	`seuilAlerte` varchar(50),
	`frequenceMesure` int,
	`derniereMesure` varchar(50),
	`derniereMesureDate` timestamp,
	`actif` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `capteurs_id` PRIMARY KEY(`id`),
	CONSTRAINT `capteurs_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `categoriesEquipement` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`description` text,
	`parentId` int,
	`niveau` int NOT NULL DEFAULT 0,
	`ordre` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `categoriesEquipement_id` PRIMARY KEY(`id`),
	CONSTRAINT `categoriesEquipement_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `categoriesPieces` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`description` text,
	`parentId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `categoriesPieces_id` PRIMARY KEY(`id`),
	CONSTRAINT `categoriesPieces_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `commandesAchat` (
	`id` int AUTO_INCREMENT NOT NULL,
	`numero` varchar(50) NOT NULL,
	`fournisseurId` int NOT NULL,
	`dateCommande` timestamp NOT NULL DEFAULT (now()),
	`dateLivraisonPrevue` timestamp,
	`dateLivraisonReelle` timestamp,
	`statut` enum('brouillon','validee','envoyee','recue','annulee') NOT NULL DEFAULT 'brouillon',
	`montantTotal` int,
	`devise` varchar(10) DEFAULT 'EUR',
	`notes` text,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `commandesAchat_id` PRIMARY KEY(`id`),
	CONSTRAINT `commandesAchat_numero_unique` UNIQUE(`numero`)
);
--> statement-breakpoint
CREATE TABLE `contrats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`numero` varchar(50) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`type` enum('garantie','maintenance','service','location') NOT NULL,
	`fournisseurId` int NOT NULL,
	`equipementId` int,
	`dateDebut` timestamp NOT NULL,
	`dateFin` timestamp NOT NULL,
	`montant` int,
	`devise` varchar(10) DEFAULT 'EUR',
	`frequencePaiement` varchar(50),
	`sla` text,
	`description` text,
	`documentUrl` text,
	`statut` enum('actif','expire','resilie','en_attente') NOT NULL DEFAULT 'actif',
	`alerteRenouvellement` int DEFAULT 30,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `contrats_id` PRIMARY KEY(`id`),
	CONSTRAINT `contrats_numero_unique` UNIQUE(`numero`)
);
--> statement-breakpoint
CREATE TABLE `demandesIntervention` (
	`id` int AUTO_INCREMENT NOT NULL,
	`numero` varchar(50) NOT NULL,
	`titre` varchar(255) NOT NULL,
	`description` text,
	`equipementId` int,
	`siteId` int NOT NULL,
	`demandeurId` int NOT NULL,
	`priorite` enum('basse','normale','haute','urgente') NOT NULL DEFAULT 'normale',
	`statut` enum('nouvelle','en_attente','assignee','en_cours','terminee','annulee') NOT NULL DEFAULT 'nouvelle',
	`dateDemande` timestamp NOT NULL DEFAULT (now()),
	`dateEcheance` timestamp,
	`imageUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `demandesIntervention_id` PRIMARY KEY(`id`),
	CONSTRAINT `demandesIntervention_numero_unique` UNIQUE(`numero`)
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(255) NOT NULL,
	`type` enum('manuel','plan','certificat','rapport','photo','autre') NOT NULL,
	`description` text,
	`fileUrl` text NOT NULL,
	`fileKey` varchar(500) NOT NULL,
	`mimeType` varchar(100),
	`taille` int,
	`equipementId` int,
	`ordreTravailId` int,
	`contratId` int,
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `equipements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`description` text,
	`categorieId` int NOT NULL,
	`siteId` int NOT NULL,
	`fabricant` varchar(255),
	`modele` varchar(255),
	`numeroSerie` varchar(255),
	`dateAcquisition` timestamp,
	`dateMiseEnService` timestamp,
	`valeurAcquisition` int,
	`dureeVieEstimee` int,
	`statut` enum('operationnel','en_panne','en_maintenance','hors_service','en_attente') NOT NULL DEFAULT 'operationnel',
	`criticite` enum('faible','moyenne','haute','critique') NOT NULL DEFAULT 'moyenne',
	`emplacement` text,
	`qrCode` varchar(255),
	`imageUrl` text,
	`documentationUrl` text,
	`bimModelId` varchar(255),
	`latitude` varchar(50),
	`longitude` varchar(50),
	`parentId` int,
	`compteurType` varchar(50),
	`compteurValeur` int DEFAULT 0,
	`compteurUnite` varchar(20),
	`garantieFinDate` timestamp,
	`fournisseurId` int,
	`actif` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `equipements_id` PRIMARY KEY(`id`),
	CONSTRAINT `equipements_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `fournisseurs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`type` enum('pieces','service','mixte') NOT NULL,
	`adresse` text,
	`ville` varchar(100),
	`codePostal` varchar(20),
	`pays` varchar(100),
	`telephone` varchar(50),
	`email` varchar(320),
	`siteWeb` varchar(255),
	`contactPrincipal` varchar(255),
	`delaiLivraison` int,
	`conditionsPaiement` text,
	`actif` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fournisseurs_id` PRIMARY KEY(`id`),
	CONSTRAINT `fournisseurs_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `interventions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ordreTravailId` int NOT NULL,
	`technicienId` int NOT NULL,
	`dateDebut` timestamp NOT NULL,
	`dateFin` timestamp,
	`duree` int,
	`travailEffectue` text,
	`observations` text,
	`problemeResolu` boolean DEFAULT true,
	`coutMainOeuvre` int,
	`coutPieces` int,
	`coutTotal` int,
	`signatureUrl` text,
	`photosUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `interventions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lignesCommande` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commandeId` int NOT NULL,
	`pieceId` int NOT NULL,
	`quantite` int NOT NULL,
	`prixUnitaire` int NOT NULL,
	`montantTotal` int NOT NULL,
	`quantiteRecue` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lignesCommande_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mesuresCapteurs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`capteurId` int NOT NULL,
	`valeur` varchar(50) NOT NULL,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`anomalie` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `mesuresCapteurs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mouvementsStock` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pieceId` int NOT NULL,
	`type` enum('entree','sortie','ajustement','transfert') NOT NULL,
	`quantite` int NOT NULL,
	`prixUnitaire` int,
	`motif` text,
	`ordreTravailId` int,
	`utilisateurId` int NOT NULL,
	`dateMouvement` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `mouvementsStock_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`titre` varchar(255) NOT NULL,
	`message` text,
	`type` enum('info','alerte','urgence','maintenance','stock') NOT NULL,
	`lue` boolean NOT NULL DEFAULT false,
	`actionUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ordresTravail` (
	`id` int AUTO_INCREMENT NOT NULL,
	`numero` varchar(50) NOT NULL,
	`titre` varchar(255) NOT NULL,
	`description` text,
	`type` enum('corrective','preventive','predictive','ameliorative','reglementaire') NOT NULL,
	`equipementId` int,
	`siteId` int NOT NULL,
	`demandeId` int,
	`priorite` enum('basse','normale','haute','urgente') NOT NULL DEFAULT 'normale',
	`statut` enum('planifie','en_attente','en_cours','suspendu','termine','annule') NOT NULL DEFAULT 'planifie',
	`technicienId` int,
	`datePlanifiee` timestamp,
	`dateDebut` timestamp,
	`dateFin` timestamp,
	`dureeEstimee` int,
	`dureeReelle` int,
	`coutEstime` int,
	`coutReel` int,
	`instructions` text,
	`compteurDebut` int,
	`compteurFin` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ordresTravail_id` PRIMARY KEY(`id`),
	CONSTRAINT `ordresTravail_numero_unique` UNIQUE(`numero`)
);
--> statement-breakpoint
CREATE TABLE `pieces` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`description` text,
	`categorieId` int NOT NULL,
	`type` enum('piece_rechange','consommable','epi','outillage') NOT NULL,
	`unite` varchar(50),
	`prixUnitaire` int,
	`stockMin` int DEFAULT 0,
	`stockMax` int,
	`stockActuel` int DEFAULT 0,
	`seuilAlerte` int,
	`fournisseurId` int,
	`reference` varchar(255),
	`emplacement` varchar(255),
	`imageUrl` text,
	`actif` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pieces_id` PRIMARY KEY(`id`),
	CONSTRAINT `pieces_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `plansMaintenance` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`description` text,
	`equipementId` int,
	`categorieId` int,
	`type` enum('calendaire','compteur','conditionnel') NOT NULL,
	`frequence` int,
	`uniteFrequence` enum('jours','semaines','mois','annees','heures','kilometres'),
	`seuilCompteur` int,
	`tachesJson` text,
	`dureeEstimee` int,
	`actif` boolean NOT NULL DEFAULT true,
	`prochaineDatePrevue` timestamp,
	`derniereDateExecution` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `plansMaintenance_id` PRIMARY KEY(`id`),
	CONSTRAINT `plansMaintenance_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `sites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`adresse` text,
	`ville` varchar(100),
	`codePostal` varchar(20),
	`pays` varchar(100),
	`latitude` varchar(50),
	`longitude` varchar(50),
	`responsableId` int,
	`actif` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sites_id` PRIMARY KEY(`id`),
	CONSTRAINT `sites_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','technicien','gestionnaire') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `specialite` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `disponible` boolean DEFAULT true;--> statement-breakpoint
CREATE INDEX `equipement_idx` ON `capteurs` (`equipementId`);--> statement-breakpoint
CREATE INDEX `parent_idx` ON `categoriesEquipement` (`parentId`);--> statement-breakpoint
CREATE INDEX `numero_idx` ON `commandesAchat` (`numero`);--> statement-breakpoint
CREATE INDEX `fournisseur_idx` ON `commandesAchat` (`fournisseurId`);--> statement-breakpoint
CREATE INDEX `statut_idx` ON `commandesAchat` (`statut`);--> statement-breakpoint
CREATE INDEX `numero_idx` ON `contrats` (`numero`);--> statement-breakpoint
CREATE INDEX `fournisseur_idx` ON `contrats` (`fournisseurId`);--> statement-breakpoint
CREATE INDEX `statut_idx` ON `contrats` (`statut`);--> statement-breakpoint
CREATE INDEX `numero_idx` ON `demandesIntervention` (`numero`);--> statement-breakpoint
CREATE INDEX `statut_idx` ON `demandesIntervention` (`statut`);--> statement-breakpoint
CREATE INDEX `priorite_idx` ON `demandesIntervention` (`priorite`);--> statement-breakpoint
CREATE INDEX `equipement_idx` ON `documents` (`equipementId`);--> statement-breakpoint
CREATE INDEX `ot_idx` ON `documents` (`ordreTravailId`);--> statement-breakpoint
CREATE INDEX `code_idx` ON `equipements` (`code`);--> statement-breakpoint
CREATE INDEX `categorie_idx` ON `equipements` (`categorieId`);--> statement-breakpoint
CREATE INDEX `site_idx` ON `equipements` (`siteId`);--> statement-breakpoint
CREATE INDEX `statut_idx` ON `equipements` (`statut`);--> statement-breakpoint
CREATE INDEX `criticite_idx` ON `equipements` (`criticite`);--> statement-breakpoint
CREATE INDEX `code_idx` ON `fournisseurs` (`code`);--> statement-breakpoint
CREATE INDEX `ot_idx` ON `interventions` (`ordreTravailId`);--> statement-breakpoint
CREATE INDEX `technicien_idx` ON `interventions` (`technicienId`);--> statement-breakpoint
CREATE INDEX `commande_idx` ON `lignesCommande` (`commandeId`);--> statement-breakpoint
CREATE INDEX `capteur_idx` ON `mesuresCapteurs` (`capteurId`);--> statement-breakpoint
CREATE INDEX `timestamp_idx` ON `mesuresCapteurs` (`timestamp`);--> statement-breakpoint
CREATE INDEX `piece_idx` ON `mouvementsStock` (`pieceId`);--> statement-breakpoint
CREATE INDEX `type_idx` ON `mouvementsStock` (`type`);--> statement-breakpoint
CREATE INDEX `date_idx` ON `mouvementsStock` (`dateMouvement`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `notifications` (`userId`);--> statement-breakpoint
CREATE INDEX `lue_idx` ON `notifications` (`lue`);--> statement-breakpoint
CREATE INDEX `numero_idx` ON `ordresTravail` (`numero`);--> statement-breakpoint
CREATE INDEX `type_idx` ON `ordresTravail` (`type`);--> statement-breakpoint
CREATE INDEX `statut_idx` ON `ordresTravail` (`statut`);--> statement-breakpoint
CREATE INDEX `equipement_idx` ON `ordresTravail` (`equipementId`);--> statement-breakpoint
CREATE INDEX `technicien_idx` ON `ordresTravail` (`technicienId`);--> statement-breakpoint
CREATE INDEX `code_idx` ON `pieces` (`code`);--> statement-breakpoint
CREATE INDEX `categorie_idx` ON `pieces` (`categorieId`);--> statement-breakpoint
CREATE INDEX `type_idx` ON `pieces` (`type`);--> statement-breakpoint
CREATE INDEX `code_idx` ON `plansMaintenance` (`code`);--> statement-breakpoint
CREATE INDEX `equipement_idx` ON `plansMaintenance` (`equipementId`);--> statement-breakpoint
CREATE INDEX `code_idx` ON `sites` (`code`);--> statement-breakpoint
CREATE INDEX `role_idx` ON `users` (`role`);