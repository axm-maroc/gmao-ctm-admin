# GMAO Maintenance Pro - Solution CTM Maroc

**Solution de Gestion de la Maintenance Assistée par Ordinateur pour la Compagnie de Transports au Maroc**

---

## Présentation de la solution

**GMAO Maintenance Pro** est une solution complète de gestion de la maintenance développée spécifiquement pour répondre aux besoins de la **Compagnie de Transports au Maroc (CTM)**. Cette application web moderne permet de gérer l'ensemble du parc d'autocars, de planifier et suivre les interventions de maintenance, de gérer les stocks de pièces de rechange, et d'optimiser les coûts d'exploitation grâce à des tableaux de bord analytiques en temps réel.

La solution s'inspire des meilleures pratiques de **Coswin 8i** (leader mondial des solutions GMAO développé par Siveco) tout en étant adaptée aux spécificités du secteur du transport routier de voyageurs au Maroc.

---

## Contexte CTM

La Compagnie de Transports au Maroc (CTM) est le principal opérateur de transport routier de voyageurs au Maroc, avec une flotte d'autocars modernes desservant l'ensemble du territoire national. La gestion efficace de la maintenance de cette flotte est essentielle pour garantir la sécurité des passagers, la fiabilité du service, et la maîtrise des coûts d'exploitation.

### Défis spécifiques

La CTM fait face à plusieurs défis opérationnels majeurs. Le **parc d'autocars hétérogène** comprend différentes marques (Mercedes, Scania, Volvo, Irisbus, MAN, Setra) nécessitant des compétences et des pièces spécifiques. Les **contraintes réglementaires** imposent des contrôles techniques réguliers et le respect strict des normes de sécurité. L'**optimisation des coûts** nécessite de réduire les immobilisations imprévues et d'optimiser les stocks de pièces. La **traçabilité complète** exige un historique détaillé de toutes les interventions pour chaque véhicule. Enfin, la **gestion multi-sites** doit coordonner la maintenance entre les différentes gares routières et l'atelier central.

---

## Modules fonctionnels

### Tableau de bord principal

Le tableau de bord offre une **vue d'ensemble en temps réel** de l'état de la flotte et des opérations de maintenance. Les **indicateurs clés** affichent le nombre total d'autocars avec leur statut (opérationnels, en panne, en maintenance), les ordres de travail en cours et planifiés, les demandes d'intervention en attente, et les alertes de stock faible.

Les **alertes prioritaires** mettent en évidence les demandes d'intervention urgentes, les pièces en rupture de stock nécessitant une commande immédiate, et les contrats de maintenance expirant dans les 30 prochains jours. Des **actions rapides** permettent de créer rapidement une nouvelle demande d'intervention, un ordre de travail, ou d'accéder aux équipements et rapports.

### Gestion des équipements (Autocars)

Ce module assure la **gestion complète de la flotte** avec un inventaire détaillé de chaque autocar incluant le code d'identification (BUS-001, BUS-002, etc.), la marque et le modèle (Mercedes Travego, Scania Touring, Volvo 9700, etc.), le numéro de série (VIN), les dates d'acquisition et de mise en service, la valeur d'acquisition et la durée de vie estimée, le statut opérationnel actuel, la criticité pour la priorisation des interventions, l'affectation à une ligne ou un site, et les compteurs kilométriques.

Les **fonctionnalités** comprennent une recherche multicritères, un filtrage par statut et criticité, une vue détaillée de chaque autocar avec son historique complet, le suivi des compteurs kilométriques, et des statistiques par marque et site.

### Demandes d'intervention

Ce module gère le **cycle de vie des demandes** depuis la création par les chauffeurs ou le personnel de maintenance, avec numéro automatique, description du problème, autocar concerné, site, demandeur, et priorité (basse, normale, haute, urgente). Le **suivi du statut** permet de suivre l'évolution (nouvelle, en attente, assignée, en cours, terminée, annulée).

Les **fonctionnalités** incluent une vue par statut avec onglets, un filtrage et recherche, l'assignation à un technicien, la conversion automatique en ordre de travail, et l'historique des actions.

### Ordres de travail

Ce module assure la **gestion complète des OT** avec numéro unique, titre et description détaillée, type de maintenance (corrective pour pannes, préventive selon planning, prédictive basée sur l'analyse, améliorative pour upgrades, réglementaire pour contrôles obligatoires), autocar et site concernés, priorité et statut, dates de planification et d'exécution, durées estimée et réelle, coûts estimé et réel, technicien assigné, instructions détaillées, et pièces utilisées.

Les **fonctionnalités** comprennent une vue par statut avec onglets, la planification avec calendrier, le suivi du temps et des coûts en temps réel, la gestion des pièces consommées avec mise à jour automatique du stock, et l'historique complet des interventions.

### Maintenance préventive

Ce module permet la **planification des programmes** avec code et nom du plan, description, catégorie d'équipements concernés, type (calendaire basé sur le temps ou compteur basé sur le kilométrage), fréquence et unité (jours, mois, kilomètres), liste détaillée des tâches à effectuer, durée estimée, et prochaine date prévue.

La **génération automatique** crée des ordres de travail selon la fréquence définie, met à jour la prochaine date prévue après exécution, et assure le suivi de l'exécution. Les **plans types** incluent la révision 10 000 km (vidange, filtres, contrôles), la révision 30 000 km (révision majeure complète), le contrôle mensuel climatisation, et le contrôle technique annuel réglementaire.

### Maintenance prédictive

Ce module offre une **analyse prédictive basée sur l'IA** avec calcul du MTBF (Mean Time Between Failures) pour chaque autocar, identification des équipements à risque de panne, estimation du délai avant panne probable, et recommandations d'interventions préventives.

Les **alertes proactives** signalent les autocars en risque critique nécessitant une intervention immédiate, ceux en risque élevé nécessitant une planification rapide, et ceux en risque moyen nécessitant une surveillance renforcée. Les **indicateurs** incluent le nombre de pannes historiques, le MTBF en jours, le temps depuis la dernière panne, et le kilométrage actuel.

### Stock et EPI

Ce module assure la **gestion de l'inventaire** avec code unique, nom et description, catégorie (moteur, freinage, pneumatiques, électrique, climatisation, lubrifiants, EPI), type (pièce de rechange, consommable, EPI, outil), unité de mesure, stock actuel et seuils (minimum, maximum, alerte), prix unitaire, fournisseur et référence, et emplacement dans le magasin.

Les **fonctionnalités** comprennent des alertes automatiques de stock faible, le suivi des mouvements (entrées, sorties, ajustements), l'historique des consommations par autocar, la valorisation du stock, et la gestion spécifique des EPI (gants, lunettes, chaussures de sécurité).

### Achats

Ce module gère les **commandes fournisseurs** avec numéro automatique, date de commande, fournisseur, statut (brouillon, envoyée, confirmée, reçue, annulée), montant total en MAD, et lignes de commande détaillées (pièce, quantité, prix unitaire).

Le **suivi des réceptions** enregistre les dates de réception, les quantités reçues, les écarts éventuels, et assure la mise à jour automatique du stock.

### Contrats

Ce module assure la **gestion des contrats** avec numéro unique, nom et description, type (maintenance, garantie, location, service), fournisseur ou prestataire, autocar concerné ou tous équipements, dates de début et fin, montant et devise (MAD), fréquence de paiement, SLA et conditions (délai d'intervention, disponibilité garantie), et statut (actif, expiré, suspendu, résilié).

Les **fonctionnalités** incluent des alertes d'expiration automatiques, le suivi des prestations réalisées, l'historique des renouvellements, et la gestion des factures.

### Fournisseurs

Ce module maintient un **portefeuille fournisseurs** avec code unique, nom, type (pièces, service, mixte), coordonnées complètes (adresse, ville, téléphone, email), contact principal, délai de livraison moyen en jours, et statut actif/inactif.

Les **fonctionnalités** comprennent l'évaluation des fournisseurs, l'historique des commandes, le suivi des performances (respect des délais, qualité), et la gestion des contacts multiples.

### Sites CTM

Ce module gère les **localisations** avec code unique (CTM-CASA, CTM-RABAT, etc.), nom (Gare routière Casablanca, etc.), adresse complète, ville et code postal, pays (Maroc), coordonnées GPS (latitude, longitude), et statut actif/inactif.

Les **sites principaux** incluent Casablanca (gare routière et atelier central), Rabat, Marrakech, Fès, Tanger, et Agadir. Les **fonctionnalités** comprennent une vue cartographique (préparation pour intégration SIG), le rattachement des autocars à leur site d'affectation, et des statistiques par site.

### Rapports et KPI

Ce module offre des **indicateurs de performance** avec le taux de maintenance préventive (objectif 70%), le MTBF (Mean Time Between Failures) en jours, le MTTR (Mean Time To Repair) en heures, le taux de disponibilité de la flotte en pourcentage, et le coût moyen de maintenance par autocar.

Les **analyses** comprennent la répartition des interventions par type de maintenance, l'évolution des coûts mensuels, la distribution des autocars par statut, les tendances de performance par marque, et l'analyse des pannes récurrentes.

Les **visualisations** utilisent des graphiques en barres pour les types de maintenance, des graphiques linéaires pour l'évolution des coûts, des indicateurs de progression pour les KPI, des tableaux de synthèse, et des exports Excel/PDF.

### Utilisateurs

Ce module gère les **comptes utilisateurs** avec nom et email, méthode de connexion (OAuth Manus), rôle (administrateur ou utilisateur), date de création, et dernière connexion.

Les **rôles** incluent l'**administrateur** avec accès complet à toutes les fonctionnalités et la gestion des utilisateurs, et l'**utilisateur** avec accès aux fonctionnalités opérationnelles (consultation, création de demandes, rapports).

---

## Données d'exemple CTM

La solution est livrée avec des **données d'exemple réalistes** adaptées au contexte marocain.

### Autocars

La flotte comprend 6 autocars représentatifs :
- **BUS-001** : Mercedes Travego 55 places, 285 000 km, ligne Casablanca-Marrakech
- **BUS-002** : Scania Touring 49 places, 420 000 km, ligne Rabat-Fès
- **BUS-003** : Volvo 9700 53 places, 195 000 km, ligne Casablanca-Tanger
- **BUS-004** : Irisbus Magelys 51 places, 520 000 km, ligne Marrakech-Agadir (en maintenance)
- **BUS-005** : MAN Lion's Coach 57 places, 240 000 km, ligne Fès-Tanger
- **BUS-006** : Setra S 516 HD 55 places, 85 000 km, ligne Casablanca-Agadir

### Sites

7 sites CTM au Maroc :
- Gare routière Casablanca (Boulevard Mohammed V)
- Gare routière Rabat (Avenue Hassan II)
- Gare routière Marrakech (Avenue Mohammed VI)
- Gare routière Fès (Boulevard Allal El Fassi)
- Gare routière Tanger (Avenue des FAR)
- Gare routière Agadir (Boulevard Hassan II)
- Atelier central Casablanca (Zone industrielle Ain Sebaa)

### Fournisseurs

5 fournisseurs marocains :
- **Auto Hall Maroc** : Pièces automobiles (Casablanca)
- **SMEIA** : Équipements industriels (Casablanca)
- **Pneumatiques Maroc** : Pneus et accessoires (Casablanca)
- **Maintenance Plus** : Services de maintenance (Rabat)
- **Climatisation Professionnelle Maroc** : Services climatisation (Casablanca)

### Pièces de rechange

8 pièces types :
- Filtre à huile moteur (45 en stock)
- Plaquettes de frein avant (28 en stock)
- Pneu 295/80R22.5 Michelin (12 en stock - alerte)
- Batterie 12V 180Ah (8 en stock)
- Filtre climatisation (22 en stock)
- Huile moteur 15W40 (850 litres en stock)
- Gants de mécanicien EPI (65 paires)
- Lunettes de protection EPI (42 pièces)

### Contrats

3 contrats actifs :
- Contrat maintenance Mercedes (180 000 MAD/an)
- Contrat climatisation tous véhicules (95 000 MAD/an)
- Garantie constructeur BUS-006 (expire mars 2025)

### Plans de maintenance

4 plans types :
- Révision 10 000 km (7 tâches, 180 min)
- Révision 30 000 km (8 tâches, 360 min)
- Contrôle mensuel climatisation (4 tâches, 60 min)
- Contrôle technique annuel (6 tâches, 120 min)

---

## Avantages pour la CTM

La solution GMAO Maintenance Pro apporte de nombreux bénéfices opérationnels et stratégiques à la CTM.

### Amélioration de la disponibilité

La **maintenance préventive planifiée** réduit les pannes imprévues, la **maintenance prédictive** anticipe les défaillances, et la **gestion optimisée des stocks** évite les ruptures de pièces critiques.

### Réduction des coûts

Le **suivi précis des coûts** par autocar et par intervention, l'**optimisation des stocks** évite le surstockage et les ruptures, et la **négociation fournisseurs** s'appuie sur des données consolidées.

### Conformité réglementaire

La **traçabilité complète** de toutes les interventions, le **respect des échéances** de contrôles techniques, et l'**historique détaillé** pour les audits sont garantis.

### Optimisation des ressources

La **planification efficace** des interventions, l'**allocation optimale** des techniciens, et la **gestion des priorités** basée sur la criticité sont assurées.

### Aide à la décision

Les **tableaux de bord en temps réel** offrent une visibilité complète, les **KPI de performance** permettent le pilotage stratégique, et les **analyses prédictives** anticipent les besoins futurs.

---

## Évolutions futures

### Intégration BIM

L'intégration du Building Information Modeling permettra la visualisation 3D des autocars avec leurs composants, le lien entre modèle 3D et données GMAO, et la navigation interactive dans les systèmes.

### Intégration SIG

L'intégration des Systèmes d'Information Géographique offrira une cartographie interactive des sites CTM au Maroc, la localisation GPS en temps réel des autocars, l'optimisation des tournées de maintenance, et la gestion des interventions terrain.

### IoT et télématique

L'intégration de l'Internet des Objets permettra la collecte automatique des données de compteurs, la surveillance en temps réel des paramètres moteur (température, pression, etc.), le déclenchement automatique d'alertes, et la géolocalisation des véhicules.

### Intelligence artificielle avancée

L'utilisation avancée de l'IA permettra la prédiction des pannes par machine learning, l'optimisation automatique des plans de maintenance, la recommandation intelligente de pièces de rechange, et l'analyse des tendances de consommation.

### Application mobile

Le développement d'une application mobile offrira un accès terrain pour les techniciens, la saisie des interventions en mobilité, la consultation des fiches techniques, et la prise de photos et signatures.

---

## Support et formation

### Formation des utilisateurs

Un programme de formation complet est proposé avec une formation administrateurs (2 jours) couvrant la configuration système, la gestion des utilisateurs, et les paramètres avancés, et une formation utilisateurs (1 jour) couvrant les fonctionnalités opérationnelles, la saisie des données, et la consultation des rapports.

### Documentation

Une documentation complète est fournie avec des guides utilisateurs par module, des tutoriels vidéo, une FAQ détaillée, et des fiches de procédures.

### Support technique

Un support technique est disponible avec une assistance téléphonique et email, des mises à jour régulières, et un suivi personnalisé.

---

## Conclusion

**GMAO Maintenance Pro** est une solution complète, moderne et adaptée aux besoins spécifiques de la Compagnie de Transports au Maroc. Elle permet d'optimiser la gestion de la maintenance de la flotte d'autocars, de réduire les coûts d'exploitation, d'améliorer la disponibilité des véhicules, et de garantir la conformité réglementaire.

La solution est prête pour un déploiement en production et peut être étendue avec les modules BIM, SIG, IoT et IA selon les besoins stratégiques de la CTM.

---

**Document rédigé par Manus AI**  
**Date:** 24 octobre 2025  
**Version:** 2.0 - Adaptation CTM Maroc

