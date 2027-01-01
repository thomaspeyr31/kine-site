# Analyses de sécurité

Deux outils complémentaires vérifient le projet, à chaque push et à chaque pull request (`.github/workflows/security.yml`).

| | SAST | DAST |
|---|---|---|
| Outil | Semgrep | OWASP ZAP |
| Ce qu'il regarde | le **code**, sans le lancer | le **site lancé**, sans voir le code |
| Ce qu'il fait | cherche des écritures dangereuses | se connecte en patient et envoie des attaques |
| Point fort | montre la ligne exacte | prouve le problème en conditions réelles |
| Limite | beaucoup de fausses alertes | ne teste que les pages qu'il connaît |

## Lancer les analyses

Il faut Docker, rien d'autre.

```bash
./security/semgrep.sh    # environ 1 minute
./security/zap.sh        # environ 6 minutes, rapport : security/rapports/zap.html
```

**ZAP ne vise jamais un site en ligne.** Le site, sa base et ZAP tournent sur un réseau Docker sans accès à Internet (`internal: true`). La base est jetable et ne contient que des données de démonstration.

## Ce qui a été trouvé et corrigé

| Trouvé par | Problème | Risque | Correction |
|---|---|---|---|
| Semgrep | **Redirection ouverte** à la connexion : `connexion.html?next=/\autre-site.fr` envoyait vers un autre site | un lien vers le vrai site mène, après connexion, à une copie qui vole le mot de passe | l'adresse est lue par le navigateur et refusée si elle quitte le site (`public/js/auth.js`) |
| ZAP | **CSP trop large** pour les polices : `font-src https:` (valeur par défaut de Helmet) | une page piégée pouvait charger des polices de n'importe quel site | `font-src 'self'` (`src/server.js`) |
| ZAP | Des formulaires sans `method` : sans JavaScript, le mot de passe partait **dans l'adresse** de la page | mot de passe visible dans l'historique et les journaux | `method="post"` sur tous les formulaires |
| Relecture | **Injection de formule** dans l'export CSV : un patient nommé `=HYPERLINK(...)` | la formule s'exécute dans l'Excel du kiné | apostrophe ajoutée devant `=`, `+`, `-` et `@` (`src/routes/admin.js`) |
| `npm audit` | Faille connue dans `mysql2` 3.24.6 (GHSA-f763-mv98-7rv9) | injection SQL avec un réglage particulier de MySQL | mise à jour en 3.27.0 |

## Alertes écartées, et pourquoi

Chaque alerte Semgrep écartée porte un commentaire `nosemgrep` avec sa raison, juste à côté du code concerné.

| Alerte | Pourquoi ce n'est pas une faille ici |
|---|---|
| Hash bcrypt dans `demo-accounts.sql` | comptes de démonstration, jamais créés en production |
| Requête SQL dans `db.js` | les valeurs passent par des paramètres `?`, jamais dans le texte SQL |
| Pas de middleware CSRF | l'API refuse toute modification qui n'est pas en JSON, et le cookie est `SameSite=Lax` |
| Cookie de session sans `domain` ni `path` | les valeurs par défaut sont les bonnes ; `secure` est actif en production |
| `res.send` avec des données | ce sont des PDF et des fichiers calendrier, pas du HTML |
| `Host` transmis par Nginx | le site construit ses liens avec `BASE_URL`, jamais avec `Host` |
| Fonction appelée par son nom dans `core.js` | le nom vient des onglets écrits dans la page |
| Texte variable dans `console.error` | le nom est une constante du code |
| ZAP : pas de jeton anti-CSRF dans les formulaires | même raison que plus haut : l'API n'accepte que du JSON (écartée dans `security/zap.yaml`) |

Trois règles génériques sont désactivées : elles signalent chaque `innerHTML`, même protégé (184 alertes). Une règle maison les remplace (`security/semgrep-regles.yml`) : elle bloque un nom, un message ou un commentaire inséré dans du HTML sans `esc()`.

## Limites

- ZAP se connecte en patient : l'espace du kiné (`/api/admin`) n'est pas attaqué.
- La connexion est limitée à 20 essais par 15 minutes, donc ZAP teste peu cette route.
- La règle maison repère les cas courants, sur une seule ligne. Elle ne remplace pas une relecture.
- Ces outils ne comprennent pas les règles métier, par exemple « un patient ne voit que ses factures ».
