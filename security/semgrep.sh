#!/bin/sh
# Analyse statique (SAST) du code avec Semgrep (Docker requis).
# Échoue (code 1) dès qu'une alerte n'est ni corrigée ni justifiée.
set -e
cd "$(dirname "$0")/.."

# Règles officielles de Semgrep, figées à une version précise : même résultat partout
REGLES=https://github.com/semgrep/semgrep-rules.git
VERSION=58d30412abfcfc47500ad2c6ffd5915741b18916

dossier=security/semgrep-rules
if [ "$(git -C $dossier rev-parse HEAD 2>/dev/null)" != "$VERSION" ]; then
  rm -rf $dossier && git init -q $dossier
  git -C $dossier fetch -q --depth 1 $REGLES $VERSION
  git -C $dossier checkout -q FETCH_HEAD
fi

r=$dossier
docker run --rm -v "$PWD:/src" semgrep/semgrep:1.190.0 \
  semgrep scan --metrics=off --disable-version-check --error \
  --config $r/javascript/browser/security \
  --config $r/javascript/express/security \
  --config $r/javascript/lang/security \
  --config $r/html/security \
  --config $r/dockerfile/security \
  --config $r/generic/secrets \
  --config $r/generic/nginx/security \
  --config security/semgrep-regles.yml \
  --exclude-rule "security.semgrep-rules.javascript.browser.security.insecure-document-method" \
  --exclude-rule "security.semgrep-rules.javascript.browser.security.insecure-innerhtml" \
  --exclude-rule "security.semgrep-rules.javascript.lang.security.html-in-template-string" \
  "$@" .
