# Documentation GMAO Maintenance Pro

**Solution complète de Gestion de la Maintenance Assistée par Ordinateur**

---

## Vue d'ensemble

**GMAO Maintenance Pro** est une solution complète de gestion de la maintenance inspirée de **Coswin 8i** développée par Siveco. Cette application web full-stack offre une plateforme intégrée pour gérer l'ensemble du cycle de vie de la maintenance industrielle, depuis l'inventaire des équipements jusqu'à l'analyse des performances via des tableaux de bord BI en temps réel.

### Caractéristiques principales

La solution GMAO Maintenance Pro couvre l'ensemble des besoins de maintenance d'une organisation industrielle moderne. Elle intègre la gestion complète des équipements avec leur arborescence technique, permettant un suivi détaillé de chaque actif depuis son acquisition jusqu'à sa mise hors service. Le système prend en charge les trois types de maintenance essentiels : **corrective** pour les interventions d'urgence suite à des pannes, **préventive** pour les maintenances planifiées selon un calendrier ou des seuils de compteurs, et **prédictive** basée sur l'analyse des données et des tendances pour anticiper les défaillances.

L'application offre également une gestion complète du stock avec un suivi des pièces de rechange, des consommables et des équipements de protection individuelle (EPI). Le module d'achats permet de gérer les commandes et les fournisseurs, tandis que le module de contrats assure le suivi des contrats de maintenance, des garanties et des accords de niveau de service (SLA). La dimension géographique est prise en compte grâce à la gestion des sites avec leurs coordonnées GPS, préparant l'intégration future avec des systèmes SIG (Systèmes d'Information Géographique).

Enfin, la solution se distingue par ses tableaux de bord BI en temps réel qui offrent une visibilité complète sur les indicateurs clés de performance (KPI) tels que le MTBF (Mean Time Between Failures), le MTTR (Mean Time To Repair), le taux de disponibilité des équipements et le taux de maintenance préventive.

---

## Architecture technique

### Stack technologique

L'application est construite sur une architecture moderne et performante qui garantit évolutivité et maintenabilité. Le **frontend** utilise React 19 avec TypeScript pour une interface utilisateur réactive et typée, Tailwind CSS 4 pour un design moderne et responsive, shadcn/ui pour des composants UI élégants et accessibles, et Wouter pour un routage léger et performant.

Le **backend** repose sur Express 4 comme serveur Node.js, tRPC 11 pour une communication type-safe entre frontend et backend sans besoin de REST classique, Drizzle ORM pour la gestion de la base de données avec un typage complet, et Superjson pour la sérialisation automatique des types complexes comme les dates.

La **base de données** utilise MySQL/TiDB avec 19 tables couvrant tous les modules métier, des migrations gérées par Drizzle Kit, et des relations complexes entre les entités pour garantir l'intégrité des données.

L'**authentification** est assurée par Manus OAuth avec gestion des sessions via cookies sécurisés, contrôle d'accès basé sur les rôles (admin/user), et protection des routes sensibles via des procédures protégées.

### Modèle de données

Le schéma de base de données comprend 19 tables principales organisées en plusieurs domaines fonctionnels.

Le **domaine Équipements** inclut la table `equipements` qui stocke tous les actifs avec leurs caractéristiques techniques (fabricant, modèle, numéro de série, date d'acquisition, valeur, durée de vie estimée, statut opérationnel, criticité), ainsi que les tables `categories_equipement` pour l'arborescence hiérarchique des catégories et `compteurs_equipement` pour le suivi des compteurs (heures de fonctionnement, kilomètres, cycles).

Le **domaine Maintenance** comprend `demandes_intervention` pour les demandes initiales avec priorité et statut, `ordres_travail` pour les interventions planifiées ou en cours avec type de maintenance, dates, durées, coûts et instructions, `plans_maintenance` pour les programmes de maintenance préventive avec fréquence et tâches, et `historique_maintenance` pour la traçabilité complète de toutes les interventions.

Le **domaine Stock** inclut `pieces` pour l'inventaire des pièces de rechange et consommables avec stock actuel, seuils d'alerte, prix unitaires, `categories_pieces` pour la classification, et `mouvements_stock` pour l'historique des entrées/sorties.

Le **domaine Achats** comprend `commandes` pour les commandes fournisseurs avec statut et montants, `lignes_commande` pour le détail des articles commandés, et `receptions` pour le suivi des livraisons.

Le **domaine Contrats** inclut `contrats` pour les contrats de maintenance, garanties et locations avec dates, montants, SLA, et `fournisseurs` pour le portefeuille des prestataires et fournisseurs.

Le **domaine Sites** comprend la table `sites` pour les localisations géographiques avec adresses et coordonnées GPS.

Enfin, le **domaine Utilisateurs** utilise la table `users` pour l'authentification et les rôles.

---

## Modules fonctionnels

### Tableau de bord principal

Le tableau de bord offre une vue d'ensemble complète de l'état de la maintenance. Il affiche des **indicateurs clés** tels que le nombre total d'équipements avec répartition par statut (opérationnels, en panne, en maintenance), le nombre d'ordres de travail avec leur statut (en cours, planifiés, terminés), les demandes d'intervention en attente, et les alertes de stock faible.

Les **sections d'alerte** mettent en évidence les demandes en attente nécessitant une action, les pièces en stock faible nécessitant une commande, et les contrats expirant dans les 30 prochains jours.

Des **actions rapides** permettent de créer rapidement une nouvelle demande d'intervention, un ordre de travail, ou d'accéder aux équipements et rapports.

### Gestion des équipements

Ce module offre un **inventaire complet** avec code unique, nom, description, catégorie hiérarchique, site d'implantation, fabricant et modèle, numéro de série, dates d'acquisition et de mise en service, valeur d'acquisition et durée de vie estimée, statut opérationnel (opérationnel, en panne, en maintenance, hors service, en attente), criticité (faible, moyenne, haute, critique), emplacement précis, et compteurs de fonctionnement.

Les **fonctionnalités** incluent une recherche multicritères (code, nom, description), un filtrage par statut et criticité, une vue détaillée de chaque équipement, l'historique complet des interventions, et des statistiques par catégorie et site.

### Demandes d'intervention

Ce module gère le **cycle de vie des demandes** depuis la création avec numéro automatique, titre, description, équipement concerné, site, demandeur, priorité (basse, normale, haute, urgente), jusqu'au suivi du statut (nouvelle, en attente, assignée, en cours, terminée, annulée).

Les **fonctionnalités** comprennent une vue par statut avec onglets, un filtrage et recherche, l'assignation à un technicien, la conversion en ordre de travail, et l'historique des actions.

### Ordres de travail

Ce module assure la **gestion complète des OT** avec numéro unique, titre et description, type de maintenance (corrective, préventive, prédictive, améliorative, réglementaire), équipement et site concernés, priorité, statut (planifié, en attente, en cours, suspendu, terminé, annulé), dates (planifiée, début, fin), durées (estimée, réelle), coûts (estimé, réel), technicien assigné, instructions détaillées, et pièces utilisées.

Les **fonctionnalités** incluent une vue par statut avec onglets, la planification avec calendrier, le suivi du temps et des coûts, la gestion des pièces consommées, et l'historique des interventions.

### Maintenance préventive

Ce module permet la **planification des plans** avec code et nom, description, catégorie d'équipements, type (calendaire ou basé sur compteur), fréquence et unité, liste des tâches à effectuer, durée estimée, et prochaine date prévue.

La **génération automatique** crée des ordres de travail selon la fréquence définie, met à jour la prochaine date prévue, et assure le suivi de l'exécution.

### Maintenance prédictive

Ce module offre une **analyse des tendances** avec suivi des compteurs et détection des anomalies, des **alertes proactives** basées sur des seuils configurables et l'historique des pannes, et des **recommandations** pour les interventions préventives et l'optimisation des stocks.

### Stock et EPI

Ce module assure la **gestion de l'inventaire** avec code unique, nom, description, catégorie, type (pièce de rechange, consommable, EPI, outil), unité de mesure, stock actuel, seuils (minimum, maximum, alerte), prix unitaire, fournisseur, référence fournisseur, et emplacement dans le magasin.

Les **fonctionnalités** comprennent des alertes de stock faible, le suivi des mouvements (entrées, sorties, ajustements), l'historique des consommations par équipement, et la valorisation du stock.

### Achats

Ce module gère les **commandes fournisseurs** avec numéro, date, fournisseur, statut (brouillon, envoyée, confirmée, reçue, annulée), montant total, et lignes de commande (pièce, quantité, prix unitaire).

Le **suivi des réceptions** enregistre les dates de réception, quantités reçues, et écarts éventuels, avec mise à jour automatique du stock.

### Contrats

Ce module assure la **gestion des contrats** avec numéro unique, nom, type (maintenance, garantie, location, service), fournisseur, équipement concerné ou tous équipements, dates de début et fin, montant et devise, fréquence de paiement, SLA et conditions, statut (actif, expiré, suspendu, résilié), et alerte de renouvellement.

Les **fonctionnalités** incluent des alertes d'expiration, le suivi des prestations, l'historique des renouvellements, et la gestion des factures.

### Fournisseurs

Ce module maintient un **portefeuille fournisseurs** avec code unique, nom, type (pièces, service, mixte), coordonnées complètes, contact principal, délai de livraison moyen, et statut actif/inactif.

Les **fonctionnalités** comprennent l'évaluation des fournisseurs, l'historique des commandes, le suivi des performances, et la gestion des contacts.

### Sites

Ce module gère les **localisations** avec code unique, nom, adresse complète, ville, code postal, pays, coordonnées GPS (latitude, longitude), et statut actif/inactif.

Les **fonctionnalités** incluent une vue cartographique (préparation SIG), le rattachement des équipements, et des statistiques par site.

### Rapports et KPI

Ce module offre des **indicateurs de performance** avec le taux de préventif (objectif 70%), le MTBF (Mean Time Between Failures), le MTTR (Mean Time To Repair), et le taux de disponibilité.

Les **analyses** comprennent la répartition par type de maintenance, l'évolution des coûts mensuels, la distribution des équipements par statut, et les tendances de performance.

Les **visualisations** utilisent des graphiques en barres pour les types de maintenance, des graphiques linéaires pour l'évolution des coûts, des indicateurs de progression pour les KPI, et des tableaux de synthèse.

---

## Guide d'utilisation

### Connexion et authentification

L'application utilise l'authentification Manus OAuth. Les utilisateurs doivent cliquer sur "Se connecter" sur la page d'accueil, s'authentifier via le portail Manus, puis sont automatiquement redirigés vers le tableau de bord. Le système gère deux rôles : **user** (accès aux fonctionnalités de base) et **admin** (accès complet incluant gestion des utilisateurs et paramètres).

### Navigation

La navigation s'effectue via une **barre latérale** avec menu hiérarchique, icônes explicites, et indication de la page active. Un **fil d'ariane** affiche le chemin de navigation, et des **actions rapides** sont disponibles sur le tableau de bord.

### Création d'une demande d'intervention

Pour créer une demande, accédez au module "Demandes", cliquez sur "Nouvelle demande", remplissez le formulaire (titre, description, équipement, site, priorité), puis validez. La demande reçoit un numéro automatique et peut être suivie jusqu'à sa résolution.

### Création d'un ordre de travail

Pour créer un OT, accédez au module "Ordres de travail", cliquez sur "Nouvel ordre de travail", sélectionnez le type de maintenance, choisissez l'équipement et le site, définissez la priorité et la date planifiée, ajoutez les instructions et les pièces nécessaires, assignez un technicien, puis validez.

### Suivi du stock

Pour suivre le stock, accédez au module "Stock & EPI", consultez les alertes de stock faible, créez une commande pour les pièces manquantes, et enregistrez les réceptions pour mettre à jour le stock.

### Consultation des rapports

Pour consulter les rapports, accédez au module "Rapports & KPI", sélectionnez la période d'analyse, consultez les différents onglets (KPI, Maintenance, Coûts, Équipements), et exportez les données si nécessaire.

---

## Évolutions futures

### Intégration BIM

L'intégration du Building Information Modeling permettra la visualisation 3D des équipements dans leur contexte architectural, le lien entre modèle BIM et base de données GMAO, et la navigation interactive dans les bâtiments.

### Intégration SIG

L'intégration des Systèmes d'Information Géographique offrira une cartographie interactive des sites, la localisation GPS des équipements et interventions, et l'optimisation des tournées de maintenance.

### IoT et capteurs

L'intégration de l'Internet des Objets permettra la collecte automatique des données de compteurs, la surveillance en temps réel des paramètres critiques, et le déclenchement automatique d'alertes et d'ordres de travail.

### Intelligence artificielle

L'utilisation de l'IA permettra la prédiction des pannes basée sur le machine learning, l'optimisation automatique des plans de maintenance, et la recommandation de pièces de rechange.

### Application mobile

Le développement d'une application mobile offrira un accès terrain pour les techniciens, la saisie des interventions en mobilité, et la consultation hors ligne.

---

## Support et maintenance

### Documentation technique

La documentation technique complète est disponible dans le répertoire `/docs` du projet. Elle comprend le schéma de base de données détaillé, la documentation de l'API tRPC, le guide de développement, et les procédures de déploiement.

### Mises à jour

Les mises à jour régulières incluent des correctifs de sécurité mensuels, des nouvelles fonctionnalités trimestrielles, et des mises à jour de dépendances continues.

### Contact

Pour toute question ou assistance, contactez l'équipe de support à l'adresse support@gmao-maintenance-pro.fr ou consultez la documentation en ligne sur https://docs.gmao-maintenance-pro.fr.

---

## Conclusion

**GMAO Maintenance Pro** est une solution complète et moderne qui répond aux besoins de gestion de la maintenance des organisations industrielles. Inspirée des meilleures pratiques de Coswin 8i, elle offre une plateforme intégrée, évolutive et performante pour optimiser la maintenance, réduire les coûts et améliorer la disponibilité des équipements.

La solution est prête pour une utilisation en production et peut être étendue avec les modules BIM, SIG, IoT et IA selon les besoins spécifiques de chaque organisation.

---

**Document rédigé par Manus AI**  
**Date:** 24 octobre 2025  
**Version:** 1.0

