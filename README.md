# Minhas candidaturas

Controle de candidaturas a vagas: kanban com drag-and-drop, gráficos, salário, contato do recrutador e lembrete de follow-up.

**Stack:** React 18 + TypeScript + Vite + Recharts · Node + Express + Zod · Prisma 7 + PostgreSQL

## Como rodar

```bash
# 1. banco
docker compose up -d

# 2. API (terminal 1)
cd server
npm install
npx prisma migrate dev --name init
npx prisma generate
npm run dev          # http://localhost:3333

# 3. front (terminal 2)
cd client
npm install
npm run dev          # http://localhost:5173
```

Sem Docker? Aponte `DATABASE_URL` em `server/.env` para o seu Postgres.

> Prisma 7 exige Node 20.19+ (ou 22.12+). A URL do banco fica em `server/prisma.config.ts` e o client usa o adapter `@prisma/adapter-pg`.

## API

| Método | Rota | O que faz |
|---|---|---|
| GET | `/api/applications` | lista as vagas |
| POST | `/api/applications` | cria |
| PUT | `/api/applications/:id` | edita |
| PATCH | `/api/applications/:id/stage` | muda de etapa (conta como contato) |
| PATCH | `/api/applications/:id/contact` | registra contato (zera o follow-up) |
| DELETE | `/api/applications/:id` | exclui |

## Próximos passos (bons para o portfólio)
- Autenticação (JWT) e `userId` em `Application`
- Deploy: front na Vercel, API + Postgres no Render/Railway
- Testes com Vitest + Supertest
- Histórico de etapas (tabela `StageChange`) para um funil mais preciso
# Organizador-de-Vagas
