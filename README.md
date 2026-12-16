# Site AAVANAS

Site vitrine statique (HTML + CSS, sans build, sans cookie ni traceur), sur le modèle de `nivan-site`.

- `/` : accueil (propriétaires)
- `/prestataires/` : devenir prestataire
- `/confidentialite/` : politique de confidentialité du site
- `/mentions-legales/` : mentions légales

Les boutons « Créer mon compte » renvoient vers l'app (`https://aavanas.faastrack.com/`) avec un paramètre `?source=` pour savoir d'où vient chaque inscrit (doc 13, KPI d'acquisition). À remplacer par l'adresse définitive de l'app (par ex. `app.<domaine>`).

## Avant la mise en ligne

1. Compléter les champs surlignés `[...]` dans `mentions-legales/` et `confidentialite/` (adresse, date, durée de conservation).
2. Ajouter le fichier `CNAME` avec le domaine (une seule ligne, par ex. `aavanas.fr`).

## Hébergement : GitHub Pages

Le workflow `.github/workflows/pages.yml` publie le dépôt à chaque push sur `main`. Le dépôt doit être **public** (GitHub Pages gratuit).

Réglages GitHub (une fois) : Settings > Pages > Source = « GitHub Actions », Custom domain = le domaine, puis « Enforce HTTPS ».

DNS chez OVH (zone du domaine) : mêmes enregistrements que pour nivan.app.

| Type | Sous-domaine | Cible |
|------|--------------|-------|
| A | (vide) | 185.199.108.153 |
| A | (vide) | 185.199.109.153 |
| A | (vide) | 185.199.110.153 |
| A | (vide) | 185.199.111.153 |
| AAAA | (vide) | 2606:50c0:8000::153 |
| AAAA | (vide) | 2606:50c0:8001::153 |
| AAAA | (vide) | 2606:50c0:8002::153 |
| AAAA | (vide) | 2606:50c0:8003::153 |
| CNAME | www | skeeter-aavanas.github.io. |

Ne pas toucher aux enregistrements MX, SPF (TXT) ni autoconfig/autodiscover de la messagerie.
