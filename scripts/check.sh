#!/usr/bin/env bash
set -Eeuo pipefail

APP_URL="${APP_URL:-http://localhost:3000}"
PROMETHEUS_URL="${PROMETHEUS_URL:-http://localhost:9090}"

fail() {
  printf 'FAIL: %s\n' "$1" >&2
  exit 1
}

health="$(curl -fsS "$APP_URL/health")" || fail "приложение недоступно"
[[ "$health" == *'"status":"ok"'* && "$health" == *'"db":"up"'* ]] \
  || fail "health check не подтвердил доступность PostgreSQL"
printf 'PASS: приложение и PostgreSQL доступны\n'

curl -fsS "$APP_URL/metrics" | grep -q '^http_requests_total' \
  || fail "метрики приложения недоступны"
printf 'PASS: метрики приложения доступны\n'

curl -fsS "$PROMETHEUS_URL/-/ready" >/dev/null \
  || fail "Prometheus не готов"
targets="$(curl -fsS "$PROMETHEUS_URL/api/v1/targets")" \
  || fail "не удалось получить Prometheus targets"
[[ "$targets" == *'"job":"app"'* && "$targets" == *'"health":"up"'* ]] \
  || fail "цель app не найдена или не в состоянии up"
printf 'PASS: Prometheus готов, цель app в состоянии up\n'

printf 'Все проверки пройдены.\n'
