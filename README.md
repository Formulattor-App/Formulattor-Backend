# Formulattor Backend (SQLite local)

## Rodando local

```bash
cp .env.example .env
npm install
npm run db:migrate   # cria prisma/dev.db
npm run db:seed       # matérias + 43 aulas reais + 86 exercícios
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

## Exercícios e pontuação

- Cada uma das 43 aulas tem 2 questões autorais, com 4 alternativas e uma única correta.
- A correção é feita no servidor: nenhum `GET` devolve o gabarito antes da tentativa.
- O primeiro acerto de cada questão vale 10 pontos; tentativas erradas não descontam e podem ser refeitas.
- `exercicio_acerto` é o ledger idempotente por `(usuario_id, questao_id)` e evita farmar pontos com respostas repetidas.
- `GET /exercicios`, `GET /exercicios/resumo`, `GET /exercicios/aula/:aula_id` e `POST /exercicios/:questao_id/responder` exigem autenticação e matrícula na matéria para responder.
- O seed é idempotente por `slug`/`codigo`: não apaga aulas, tentativas nem pontos existentes.

## Notas

- Banco: SQLite em `prisma/dev.db` (ignorado pelo git). `npx prisma migrate reset --force` zera e reseed.
- `JWT_SECRET` é obrigatório (fail-fast). `CORS_ORIGIN` é allowlist (padrão `http://localhost:3000`).
- WebSocket fica desligado por padrão (`ENABLE_WS=false`).
- Débitos conhecidos (não implementados nesta onda): ranking público; `GET /user/:email` público (sem senha); sem rate-limit/refresh-token.
