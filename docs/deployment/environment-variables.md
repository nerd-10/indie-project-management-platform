# Environment Variables

This document describes the environment variables required by the Indie Project Management Platform (IPMP).

## 1. Backend Configuration

The backend uses Pydantic Settings through `app/core/config.py`.

| Variable | Required | Default | Description |
|---|---|---|---|
| DATABASE_URL | Yes | None | PostgreSQL connection URL using Psycopg 3 |
| JWT_SECRET_KEY | Yes | None | JWT signing secret; minimum 32 characters |
| JWT_ACCESS_TOKEN_EXPIRE_MINUTES | No | 15 | Access-token lifetime in minutes |
| CORS_ORIGINS | No | ["http://127.0.0.1:5500"] | JSON list of allowed frontend origins |

## 2. Local Development

Copy `.env.example` to `.env` and replace the placeholder values.

Example:

    DATABASE_URL=postgresql+psycopg://indie_pm_app:your_local_password@localhost:5432/indie_pm_db
    JWT_SECRET_KEY=replace_with_a_random_secret_at_least_32_characters_long
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES=15
    CORS_ORIGINS=["http://127.0.0.1:5500"]

Never commit `.env`. Keep real credentials out of `.env.example`.

## 3. Production Backend — Render

Configure these variables in the Render Web Service settings:

| Variable | Value |
|---|---|
| DATABASE_URL | Neon pooled PostgreSQL connection URL |
| JWT_SECRET_KEY | Newly generated random secret of at least 32 characters |
| JWT_ACCESS_TOKEN_EXPIRE_MINUTES | 15 |
| CORS_ORIGINS | JSON list containing the deployed Cloudflare Pages frontend origin |

Example:

    CORS_ORIGINS=["https://your-project.pages.dev"]

Replace the example origin with the actual frontend origin. Do not include a trailing slash.

Use a production JWT secret different from development secrets.

## 4. Production Frontend — Cloudflare Pages

The frontend build script reads `API_BASE_URL` during the build.

| Variable | Description |
|---|---|
| API_BASE_URL | HTTPS origin of the deployed backend API |

Example:

    API_BASE_URL=https://your-render-service.onrender.com

The build script requires HTTPS and rejects credentials, query strings, fragments, and application paths.

It writes the public API configuration into `dist/js/config.js`.

`API_BASE_URL` is not a secret.

## 5. Production Database Migrations — GitHub Actions

The production migration workflow uses this environment secret:

| Secret | Description |
|---|---|
| DATABASE_URL | Neon direct PostgreSQL connection URL |

Configure it under the GitHub `production` environment.

Use the direct database endpoint for migrations, not the pooled application endpoint.

The workflow supplies a non-production placeholder `JWT_SECRET_KEY` because application settings are imported during Alembic execution. This placeholder must never be used for application authentication or production token signing.

## 6. Secret Management Rules

- Never commit `.env`.
- Never commit real database credentials or JWT secrets.
- Never expose backend secrets in frontend configuration.
- Do not reuse local development credentials in production.
- Keep production credentials in their respective provider secret settings.
- Rotate production secrets if they are accidentally exposed.

## 7. Deployment Configuration Summary

| Service | Configuration |
|---|---|
| Render | Backend settings and pooled Neon URL |
| Cloudflare Pages | `API_BASE_URL` at build time |
| GitHub Actions | Direct Neon URL for manual migrations |
| Local development | `.env` copied from `.env.example` |

Actual provider URLs and credentials belong in provider dashboards, not in this documentation.
