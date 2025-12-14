TeamUp — Cahier des charges MVP (v1)

Dernière mise à jour : Aug 20, 2025
Périmètre : MVP uniquement
Zones pilotes : Dakar, Paris, Nice, Grasse

1) Vision & objectifs
Vision

Faciliter la création et la rencontre de communautés locales autour d’événements simples et accessibles.

Objectifs MVP

Permettre de créer un événement local en moins de 2 minutes

Proposer un flux d’événements basé sur la proximité géographique

Permettre l’inscription et la gestion simple des participants

Lancer et tester l’adoption sur 4 villes pilotes

2) Fonctionnalités MVP
2.1 Comptes utilisateurs

Inscription et connexion par email et mot de passe

Connexion Google (optionnelle)

Réinitialisation du mot de passe

2.2 Profils utilisateurs

Photo de profil (optionnelle)

Prénom et nom ou pseudo

Bio courte

Ville (détectée automatiquement, modifiable)

Année de naissance

Centres d’intérêt (tags)

2.3 Création d’événement

Création via un formulaire en 3 étapes :

Étape 1 – Informations

Titre

Description courte

Tags / hashtags

Étape 2 – Date et lieu

Date et heure de début

Date et heure de fin

Adresse

Ville

Coordonnées géographiques (latitude / longitude)

Étape 3 – Règles

Capacité maximale

Tranche d’âge minimale et maximale

Options personnalisées :

Dress code

Matériel à apporter

Visibilité : public ou privé

Inscription avec ou sans approbation manuelle

Aperçu de l’événement

Publication immédiate

URL publique partageable

2.4 Découverte des événements

Fil principal d’événements

Classement par :

Proximité géographique

Date à venir

Filtres :

Ville

Date

Tags

Carte interactive légère

Accès à la fiche détaillée d’un événement

2.5 Fiche événement

Informations complètes de l’événement

Profil de l’organisateur

Nombre de participants

Liste des participants (visibilité optionnelle)

Boutons :

Rejoindre

Se désinscrire

Signaler

2.6 Inscription et gestion des participants

Inscription en un clic si :

Capacité disponible

Âge conforme à la tranche définie

Désinscription possible à tout moment

Mise à jour automatique du compteur de participants

Mode approbation :

Liste des demandes

Acceptation ou refus par l’organisateur

2.7 Commentaires publics

Commentaires publics sur la page de l’événement

Suppression possible par l’auteur ou par un administrateur

2.8 Géolocalisation

Détection automatique de la ville via IP au premier accès

Message d’information sur l’utilisation de la localisation

Possibilité de modifier manuellement la ville

Option de géolocalisation précise (opt-in)

Ville persistée en session ou cookie

2.9 Notifications email

Confirmation de création de compte

Confirmation de création d’événement

Confirmation d’inscription

Confirmation de désinscription

Rappel avant l’événement :

J-1

H-2

Notification d’annulation ou de modification d’événement

2.10 Modération et sécurité

Bouton de signalement :

Spam

Contenu inapproprié

Faux événement

Interface d’administration :

Masquage ou suppression d’événements

Suppression de commentaires

Bannissement d’utilisateurs

Journal d’actions administrateur

3) Rôles et permissions

Visiteur : consulter le feed et les fiches événements

Membre : créer des événements, s’inscrire, se désinscrire, commenter, signaler

Organisateur : modifier ou annuler ses événements, gérer les participants

Administrateur : modérer le contenu, gérer les utilisateurs, consulter les statistiques

4) Expériences clés (user flows)
4.1 Onboarding et localisation

Visiteur → détection de la ville → affichage du feed local → possibilité d’inscription

4.2 Création d’événement

Créer un événement → formulaire en 3 étapes → aperçu → publier

4.3 Découverte et inscription

Feed local → fiche événement → rejoindre → email de confirmation + fichier calendrier (.ics)

5) Règles métier et priorisation
Classement des événements

Proximité géographique

Date la plus proche

Nombre d’inscriptions

Rayon par défaut

Dakar, Paris : 0–10 km

Nice, Grasse : 0–20 km

Extension automatique du rayon si peu d’événements disponibles

6) Administration et statistiques

Nombre total d’utilisateurs

Nombre d’événements créés

Nombre d’inscriptions par événement

Activité par ville

7) Architecture technique (suggestion MVP)

Frontend : Next.js + Tailwind CSS

Backend : NestJS

Base de données : PostgreSQL

Cartographie : Mapbox ou Leaflet

Emails : Resend ou SendGrid

Hébergement : Vercel (front) + Railway (API / DB)