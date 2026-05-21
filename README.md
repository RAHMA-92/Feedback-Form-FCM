# Plateforme d'Évaluation des Stagiaires

**Conservation des Forêts de la Wilaya de Mostaganem**

Application web moderne de recueil des avis et évaluations des stagiaires via QR Code.

## Fonctionnalités

- Formulaire d'évaluation multilingue (Arabe/Français/Anglais)
- 12 critères d'évaluation + question Oui/Non + remarques
- Tableau de bord d'administration avec statistiques et graphiques
- Authentification sécurisée (JWT)
- Export CSV des données
- Design responsive et professionnel

## Déploiement

```bash
npm install
node server.js
```

Accès :
- Formulaire : `http://localhost:3000`
- Dashboard : `http://localhost:3000/dashboard.html`

## Identifiants

| Utilisateur | Mot de passe | Rôle |
|---|---|---|
| conservateur | forets2024 | Conservateur |
| admin | admin2024 | Administrateur |
| superviseur | super2024 | Superviseur |

## Licence

© Conservation des Forêts de la Wilaya de Mostaganem
