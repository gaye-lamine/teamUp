-- Création de la base de données TeamUp
-- Ce script est exécuté automatiquement par Docker

-- Extensions PostgreSQL utiles
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Index pour la recherche textuelle
-- Sera utilisé plus tard pour la recherche d'événements