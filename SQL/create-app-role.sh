#!/bin/sh
set -eu

psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --set=ON_ERROR_STOP=1 \
  --set=db_user="$DB_USER" \
  --set=db_password="$DB_PASSWORD" \
  --set=postgres_user="$POSTGRES_USER" <<-'EOSQL'
SELECT CASE WHEN :'db_user' = :'postgres_user'
THEN 1 / 0
ELSE 1
END;

SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'db_user', :'db_password')
WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = :'db_user')
\gexec
SELECT format('ALTER ROLE %I PASSWORD %L', :'db_user', :'db_password')
WHERE :'db_user' <> :'postgres_user'
\gexec
ALTER ROLE :"db_user" NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO :"db_user";
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE players, progress, attempt_logs TO :"db_user";
GRANT USAGE, SELECT ON SEQUENCE players_id_seq, progress_id_seq, attempt_logs_id_seq TO :"db_user";
EOSQL
