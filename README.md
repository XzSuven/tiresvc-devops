# ЛудоШины — запись на шиномонтаж

**Студент:** Абдулкеримов Али Арсенович  
**Группа:** 3р1  
**Релиз:** v1.0.0

## О проекте

REST API для записи автомобилей в очередь на шиномонтаж. Данные хранятся в PostgreSQL. Prometheus собирает метрики, Grafana показывает дашборд.

Норматив ожидания: обычная очередь — 120 минут, приоритетная — 15 минут.

## Технологии

Node.js, Express, PostgreSQL, Docker Compose, Ansible, Prometheus, Grafana, Node Exporter, GitHub Actions.

## Запуск локально

Создай `.env` на основе образца, укажи локальные значения паролей и запусти стек:

```bash
cp .env.example .env
nano .env
docker compose up -d --build
docker compose ps
curl -fsS http://localhost:3000/health
./scripts/check.sh
```

Ожидаемый ответ `/health`: `{"status":"ok","db":"up"}`.

- API: http://localhost:3000
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

## Запуск через Ansible

Перед запуском playbook нужен настроенный локальный `.env`.

```bash
ansible-playbook -i ansible/inventory.ini ansible/deploy.yml
docker compose ps
curl -fsS http://localhost:3000/health
```

## API

- `GET /health` — состояние приложения и PostgreSQL
- `GET /metrics` — метрики Prometheus
- `GET /api/tire-jobs` — список записей
- `POST /api/tire-jobs` — создать запись
- `GET /api/tire-jobs/:id` — получить запись
- `DELETE /api/tire-jobs/:id` — удалить запись

Пример создания записи:

```bash
curl -i -X POST http://localhost:3000/api/tire-jobs \
  -H 'Content-Type: application/json' \
  -d '{"client":"Абдулкеримов Али","item":"Lada Granta","wheels":4,"queue":"priority"}'
```

## Проверки и CI

Локальные проверки: `npm ci`, `npm run lint`, `npm test`.

GitHub Actions запускает линтинг, unit- и интеграционные тесты с PostgreSQL, Docker smoke check и проверку `/health`. При push в `main` и отправке тега `v*` workflow публикует образ в GHCR.

## Релиз

- Тег: [v1.0.0](https://github.com/XzSuven/tiresvc-devops/tree/v1.0.0)
- Полный SHA коммита: `ab99d87ad3f8eff5c221dd46fb93595b399d702d`
- GHCR: `ghcr.io/xzsuven/tiresvc-api:v1.0.0`

## Pull requests

- [#7 Compose и мониторинг](https://github.com/XzSuven/tiresvc-devops/pull/7)
- [#8 Скрипт самопроверки](https://github.com/XzSuven/tiresvc-devops/pull/8)
- [#9 CI: линтинг, тесты и Docker smoke check](https://github.com/XzSuven/tiresvc-devops/pull/9)
- [#10 Проверка и исправление SLA приоритетной очереди](https://github.com/XzSuven/tiresvc-devops/pull/10)
- [#11 Релиз v1.0.0](https://github.com/XzSuven/tiresvc-devops/pull/11)
- [#12 Синхронизация `main` с `develop`](https://github.com/XzSuven/tiresvc-devops/pull/12)
- [#14 Ansible deploy](https://github.com/XzSuven/tiresvc-devops/pull/14)

## Материалы для сдачи

Приложить скриншоты по этапам инструкции либо короткий Word/PDF-отчёт с подписями. Включить подтверждения запуска приложения и мониторинга, успешного CI, намеренно упавшего и исправленного SLA-теста, публикации GHCR и запуска Ansible.
