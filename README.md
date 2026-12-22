# Vindhyaswori Adarsha Boarding School Website

Monorepo for the official website of **Vindhyaswori Adarsha Boarding School** (Pokhara, Kaski, Nepal).

## Repository Structure

```text
.
├── vindhyaswori-school/   # Original static HTML/CSS design reference (untouched)
├── backend/               # Django + Django REST Framework API & Admin (managed with uv)
├── frontend/              # Next.js App Router + TypeScript frontend (managed with bun)
└── README.md
```

## Prerequisites

- [uv](https://docs.astral.sh/uv/) (Python package & environment manager)
- [bun](https://bun.sh/) (JavaScript runtime & package manager)
- PostgreSQL for production (SQLite is configured by default for local development)

## Quick Start

### 1. Backend (`backend/`)

```bash
cd backend
cp .env.example .env
uv sync
uv run python manage.py migrate
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

- Django Admin: `http://127.0.0.1:8000/admin/`
- Health check: `http://127.0.0.1:8000/api/health/`

### 2. Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env.local
bun install
bun run dev
```

- Frontend app: `http://localhost:3000`

## Verification Commands

### Backend
```bash
cd backend
uv run ruff check .
uv run pytest
uv run python manage.py check
```

### Frontend
```bash
cd frontend
bun run lint
bun run typecheck
bun run build
```
