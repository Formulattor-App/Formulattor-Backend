# Formulattor Backend (SQLite local)

## Rodando local

```bash
cp .env.example .env
npm install
npm run db:migrate   # cria prisma/dev.db
npm run db:seed       # materias + 1 aula/questao de exemplo por materia
npm run dev          # http://127.0.0.1:5000
```

Frontend: `NEXT_PUBLIC_API_URL=http://127.0.0.1:5000`.

## Verificação

```bash
npm run typecheck          # tsc --noEmit
npm run build && npm start # dist/src/server.js

# Smoke de ponta a ponta (sobe o dev em outro terminal antes):
npm run smoke
```

O smoke usa e-mails `smoke-*@exemplo.com` únicos por execução e remove os usuários de teste no fim.

## Notas

- Banco: SQLite em `prisma/dev.db` (ignorado pelo git). `npx prisma migrate reset --force` zera e reseed.
- `JWT_SECRET` é obrigatório (fail-fast). `CORS_ORIGIN` é allowlist (padrão `http://localhost:3000`).
- WebSocket fica desligado por padrão (`ENABLE_WS=false`).
- Débitos conhecidos (não implementados nesta onda): correção de questões expõe `verdadeira` ao client; ranking/pontuação sem regra de escrita; `GET /user/:email` público (sem senha); sem rate-limit/refresh-token.
