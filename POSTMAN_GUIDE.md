# 📮 Guide Postman - TeamUp API

## 🚀 Installation rapide

### 1. Importer la collection
1. Ouvrir Postman
2. Cliquer sur **Import**
3. Glisser-déposer le fichier `TeamUp_API_Collection.postman_collection.json`

### 2. Importer l'environnement
1. Cliquer sur **Import**
2. Glisser-déposer le fichier `TeamUp_Environment.postman_environment.json`
3. Sélectionner l'environnement **"TeamUp - Local Development"**

## 🔧 Configuration

### Variables d'environnement
- `base_url` : http://localhost:3001 (URL de l'API)
- `jwt_token` : Token JWT (auto-rempli après connexion)
- `user_id` : ID utilisateur (auto-rempli après inscription)
- `event_id` : ID événement (auto-rempli après création)

## 📋 Workflow de test recommandé

### 1. 🔐 Authentification
```
1. Inscription → Sauvegarde automatique du token JWT
2. Connexion → Met à jour le token si nécessaire
3. Profil utilisateur → Teste l'authentification
```

### 2. 🌍 Géolocalisation
```
1. Détecter ville via IP → Voir votre vraie localisation
2. Villes supportées → Liste des 4 villes pilotes
3. Définir ville manuellement → Changer de ville
```

### 3. 🎉 Événements
```
1. Créer événement → Sauvegarde automatique de l'event_id
2. Lister événements → Voir tous les événements
3. Événements à proximité → Géolocalisation
4. Rechercher événements → Recherche textuelle
5. Détails événement → Informations complètes
```

### 4. 👥 Participants
```
1. Rejoindre événement → S'inscrire à un événement
2. Liste participants → Voir qui participe
3. Quitter événement → Se désinscrire
```

### 5. 💬 Commentaires
```
1. Ajouter commentaire → Commenter un événement
2. Lister commentaires → Voir tous les commentaires
3. Supprimer commentaire → Modération
```

## 🎯 Tests spécifiques par ville

### 🇸🇳 Dakar (Sénégal)
```json
{
  "city": "Dakar",
  "latitude": 14.6928,
  "longitude": -17.4467,
  "radius": 10
}
```

### 🇫🇷 Paris (France)
```json
{
  "city": "Paris", 
  "latitude": 48.8566,
  "longitude": 2.3522,
  "radius": 10
}
```

### 🇫🇷 Nice (France)
```json
{
  "city": "Nice",
  "latitude": 43.7102,
  "longitude": 7.2620,
  "radius": 20
}
```

### 🇫🇷 Grasse (France)
```json
{
  "city": "Grasse",
  "latitude": 43.6584,
  "longitude": 6.9225,
  "radius": 20
}
```

## 🔍 Tests automatisés

### Scripts de test inclus
- **Inscription/Connexion** : Sauvegarde automatique du JWT token
- **Création événement** : Sauvegarde automatique de l'event_id
- **Validation des réponses** : Vérification des codes de statut

### Exemple de test automatique
```javascript
// Test automatique après inscription
if (pm.response.code === 201) {
    const response = pm.response.json();
    pm.collectionVariables.set('jwt_token', response.data.token);
    pm.test('Token JWT sauvegardé', function () {
        pm.expect(response.data.token).to.be.a('string');
    });
}
```

## 🚨 Signalements et Administration

### Pour tester les fonctions admin
1. Modifier votre email dans `.env` :
   ```
   ADMIN_EMAILS=votre-email@example.com
   ```
2. Redémarrer le serveur
3. Utiliser les endpoints `/admin/*`

## 📊 Codes de réponse

| Code | Signification | Exemple |
|------|---------------|---------|
| 200 | OK | Données récupérées |
| 201 | Created | Utilisateur/Événement créé |
| 400 | Bad Request | Données invalides |
| 401 | Unauthorized | Token manquant/invalide |
| 403 | Forbidden | Pas les permissions |
| 404 | Not Found | Ressource introuvable |
| 409 | Conflict | Email déjà utilisé |

## 🔧 Dépannage

### Token JWT invalide
1. Refaire une connexion
2. Vérifier que le token est bien sauvegardé
3. Vérifier l'en-tête Authorization

### Erreur 404 sur les événements
1. Vérifier que l'event_id est bien défini
2. Créer un événement d'abord
3. Vérifier l'URL

### Géolocalisation
- La détection IP fonctionne avec votre vraie IP
- En local, utilise l'IP publique du serveur
- Fallback désactivé pour des données réelles

## 📚 Documentation complète

- **Swagger UI** : http://localhost:3001/api/docs
- **Collection Postman** : Tests interactifs
- **Code source** : Voir les fichiers dans `/src`

---

**🎉 Prêt à tester l'API TeamUp !**