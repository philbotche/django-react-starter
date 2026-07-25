#!/bin/sh
set -eu

# Sauvegarde la base PostgreSQL du service "db" (pg_dump compressé), avec purge
# des sauvegardes plus vieilles que RETENTION_DAYS. À lancer depuis n'importe
# quel répertoire, avec les mêmes fichiers docker-compose que ceux utilisés
# pour lancer la stack.
#
# Usage :
#   ./scripts/backup_db.sh
#   COMPOSE_ARGS="-f docker-compose.yml -f docker-compose.prod.yml --env-file .env.prod" ./scripts/backup_db.sh
#   BACKUP_DIR=/var/backups/monapp RETENTION_DAYS=30 ./scripts/backup_db.sh

cd "$(dirname "$0")/.."

BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
COMPOSE_ARGS="${COMPOSE_ARGS:-}"

mkdir -p "$BACKUP_DIR"

OUT_FILE="$BACKUP_DIR/db-$TIMESTAMP.sql.gz"
echo "Sauvegarde de la base vers $OUT_FILE..."
# --clean --if-exists : le dump inclut un DROP IF EXISTS avant chaque CREATE, pour que
# la restauration soit idempotente même sur une base déjà peuplée (cf. restore_db.sh).
docker compose $COMPOSE_ARGS exec -T db sh -c 'pg_dump --clean --if-exists -U "$POSTGRES_USER" "$POSTGRES_DB"' | gzip > "$OUT_FILE"

echo "Purge des sauvegardes de plus de ${RETENTION_DAYS} jours dans $BACKUP_DIR..."
find "$BACKUP_DIR" -name '*.sql.gz' -mtime "+${RETENTION_DAYS}" -delete

echo "Sauvegarde terminée : $OUT_FILE ($(du -h "$OUT_FILE" | cut -f1))"
