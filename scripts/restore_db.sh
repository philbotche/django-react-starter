#!/bin/sh
set -eu

# Restaure une sauvegarde produite par backup_db.sh dans le service "db".
# ATTENTION : écrase toutes les données actuelles de la base.
#
# Usage :
#   ./scripts/restore_db.sh backups/db-20260101-020000.sql.gz
#   COMPOSE_ARGS="-f docker-compose.yml -f docker-compose.prod.yml --env-file .env.prod" ./scripts/restore_db.sh <fichier>

cd "$(dirname "$0")/.."

if [ $# -ne 1 ]; then
  echo "Usage: $0 <fichier.sql.gz>" >&2
  exit 1
fi

DUMP_FILE="$1"
COMPOSE_ARGS="${COMPOSE_ARGS:-}"

if [ ! -f "$DUMP_FILE" ]; then
  echo "Fichier introuvable : $DUMP_FILE" >&2
  exit 1
fi

echo "ATTENTION : ceci va écraser toutes les données actuelles de la base."
printf "Taper 'oui' pour confirmer : "
read -r CONFIRM
if [ "$CONFIRM" != "oui" ]; then
  echo "Annulé."
  exit 1
fi

echo "Restauration de $DUMP_FILE..."
gunzip -c "$DUMP_FILE" | docker compose $COMPOSE_ARGS exec -T db sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"'

echo "Restauration terminée."
