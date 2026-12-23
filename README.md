# School Typing Platform

> An interactive school typing platform for practice, assignments, progress tracking, and organized competitions.

![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma-4169E1?logo=postgresql&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

## Overview

The application combines timed and text-based typing exercises with a teacher and administrator workspace. Students can practice in Russian and English, view their performance history, and participate in class and school activities.

## Features

| Area | Capabilities |
| --- | --- |
| Typing practice | Time, word-count and text-based modes; speed, accuracy and errors |
| Student progress | Personal records, history, statistics and achievement tracking |
| Teacher workflow | Class assignments and performance summaries |
| Competitions | Scheduled olympiads, synchronized rounds, rankings and projector display |
| Administration | Class and student management, text library, moderation and activity logs |
| Reports | PDF diplomas and spreadsheet reporting |

## Architecture

```mermaid
flowchart LR
  U[Student / teacher / admin] --> W[Next.js app]
  W --> A[Auth and API routes]
  A --> P[Prisma]
  P --> D[(PostgreSQL)]
```

```text
app/          Next.js page and API routes
components/   Practice, leaderboard, admin and competition UI
lib/          Domain logic, auth, typing metrics and reports
prisma/       Schema, migrations and seed scripts
scripts/      Environment checks and maintenance helpers
```

## Local setup

Requirements: Node.js 22 (as used in the Dockerfile), npm, and a dedicated local PostgreSQL database.

```bash
cp .env.example .env
npm install
# Configure .env for your local database and development credentials.
npx prisma generate
npx prisma migrate dev
npm run admin:create
npm run db:seed-texts
npm run dev
```

Only use synthetic student accounts and test data. Configure a database dedicated to development. Environment keys are documented in [the example configuration](.env.example), including database connectivity, NextAuth URL and signing configuration.

## Quality checks

```bash
npm run lint
npx prisma validate
npm run build
```

## Deployment documentation

[PRODUCTION.md](PRODUCTION.md) describes the Docker/PostgreSQL/Nginx deployment layout, environment configuration, health checks, backups, and updates. [docker-compose.production.yml](docker-compose.production.yml) is provided for deployment configuration. A deployment is a separate operational step: review it against the intended environment, data protection obligations, and access policy.

The application handles school-related workflows; do not include credentials, personal student data, or live records in screenshots, fixtures, documentation, or public demos.
