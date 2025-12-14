Applique les modifications suivantes à l’interface frontend de l’application TeamUp, développée avec Next.js et Tailwind CSS, utilisant SSR/ISR pour le SEO et les performances.

1. Responsive design (application complète)

Rends toutes les vues de l’application entièrement responsives :

Header / navigation

Feed d’événements

Fiches événement

Formulaires (création, inscription)

Modales et drawers

Approche mobile-first :

Navigation mobile optimisée

Boutons accessibles au pouce

Grilles adaptatives

Assurer la cohérence responsive entre SSR et navigation client.

2. Typographie

Utiliser la police Poppins sur toute l’application.

Tous les titres (pages, sections, cartes, modales) doivent avoir un font-weight 600.

Hiérarchie claire :

Titres lisibles

Texte secondaire discret

Bonne lisibilité sur mobile

3. Boutons (CTA globaux)

Boutons principaux :

Fond vert turquoise

Coins fortement arrondis

États : hover, active, disabled

Boutons secondaires :

Bordure vert turquoise

Fond transparent

Utiliser les CTA de façon cohérente :

Créer un événement

Rejoindre

Publier

Confirmer

4. Terminologie & wording

Ne jamais utiliser le mot « plateforme ».

Toujours utiliser « application ».

Employer un langage simple, humain et orienté communauté.

Mettre en avant :

Les événements locaux

La proximité géographique

La facilité d’organisation et de participation

5. Authentification & onboarding

Inscription et connexion via :

Email + mot de passe

Google (optionnel)

Onboarding progressif :

Détection de la ville au premier accès

Possibilité de modification manuelle

Messages clairs sur l’usage de la géolocalisation (opt-in).

6. Feed d’événements (vue principale)

Feed par défaut :

Événements proches de l’utilisateur

Classés par date à venir

Affichage sous forme de cartes modernes :

Titre

Date / heure

Ville

Tags

Nombre de participants

Les cartes doivent être :

Cliquables

Lisibles sur mobile

Optimisées pour le rendu SSR

7. Fiche événement

Page SSR / ISR dédiée par événement.

Contenu :

Détails complets

Organisateur

Participants

Commentaires publics

CTA visibles :

Rejoindre

Se désinscrire

Signaler

États gérés clairement :

Complet

Inscription fermée

Hors tranche d’âge

8. Création d’événement (formulaire)

Formulaire en 3 étapes avec progression visible.

Validation immédiate des champs.

Expérience fluide :

Peu de champs par écran

Feedback utilisateur clair

Bouton Publier bien mis en avant.

9. Icônes

Utiliser de grandes icônes outlined dans toute l’application.

Couleur principale : vert turquoise.

Icônes utilisées pour :

Localisation

Date / calendrier

Participants

Commentaires

Paramètres

10. Cartes & composants UI

Design système cohérent :

Cartes avec coins arrondis

Ombres douces

Espacements réguliers

Les cartes importantes doivent être plus visibles :

Taille

Bordure

Accent couleur vert turquoise

11. Footer & réseaux sociaux

Footer simple présent sur toutes les pages publiques.

Icônes :

Facebook

TikTok

Instagram

LinkedIn

Style :

Outlined

Vert turquoise

Placées dans des cartes gris foncé

Coins arrondis

Effet glow vert turquoise au hover.

Texte de branding discret.

12. SEO & performance (Next.js)

Pages feed et événements en SSR / ISR.

Balises meta dynamiques :

Titre

Description

Open Graph

Chargement optimisé :

Images lazy-loaded

Composants dynamiques quand nécessaire

Accessibilité :

Contrastes

Focus visible

Labels clairs

13. Ton & expérience globale

Application :

Moderne

Rapide

Humaine

Expérience orientée :

Découverte

Simplicité

Communauté locale

Cohérence visuelle et fonctionnelle sur toutes les vues.