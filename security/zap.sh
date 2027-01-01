#!/bin/sh
# Analyse dynamique avec OWASP ZAP, sur une copie locale et jetable du site (Docker requis).
# Rapport : security/rapports/zap.html
cd "$(dirname "$0")" || exit 1
mkdir -p rapports && chmod 777 rapports   # ZAP écrit avec un autre utilisateur que le vôtre
docker compose -f docker-compose.zap.yml up --build --abort-on-container-exit --exit-code-from zap
code=$?
docker compose -f docker-compose.zap.yml down --volumes
exit $code
