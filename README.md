# URL Check — асинхронная проверка списка URL

Фуллстек-приложение: пользователь отправляет список URL, бэкенд асинхронно проверяет их
доступность (HTTP HEAD) в фоне, фронтенд показывает прогресс в реальном времени и
позволяет отменить задание.

## Стек

- **Бэкенд:** Node.js + TypeScript + NestJS v11, хранение in-memory (без БД)
- **Фронтенд:** React + TypeScript + Redux Toolkit + Vite
- **Инфраструктура:** Docker + docker-compose (nginx раздаёт фронт и проксирует `/api`)

## Структура

```
fullstack_url_test/
├── server-side/        # NestJS API   — см. server-side/README.md
├── client-side/        # React SPA    — см. client-side/README.md
└── docker-compose.yml
```

Подробности по API и логике обработки — в [server-side/README.md](server-side/README.md).

## Возможности

- Создание задания из списка URL, асинхронная обработка в фоне
- Не более 5 одновременных HEAD-запросов на задание; задания обрабатываются параллельно
- Список заданий со статистикой (успешно / с ошибкой) и выбор активного задания
- Детали активного задания: прогресс, статусы URL, HTTP-коды, ошибки, длительность
- Периодический опрос статуса с корректной остановкой при смене задания
- Отмена задания (прекращает обработку необработанных URL)

## Запуск через Docker (рекомендуется)

```bash
docker compose up --build
```

- Фронтенд: http://localhost:8080
- Бэкенд (проброшен наружу для прямого доступа): http://localhost:3000/api/jobs

Остановить: `docker compose down`.

## Локальный запуск (для разработки)

Нужны два терминала.

```bash
# 1) Бэкенд
cd server-side
npm install
npm run start:dev        # http://localhost:3000

# 2) Фронтенд
cd client-side
npm install
npm run dev              # http://localhost:5173
```

Vite проксирует `/api` на бэкенд (`localhost:3000`), поэтому CORS настраивать не нужно.

## Тесты

```bash
cd server-side
npm run test             # юнит-тесты сервиса
npm run test:e2e         # e2e-тесты API
```
