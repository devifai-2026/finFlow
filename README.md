# FinFlow Server

Single-user personal finance & debt-control backend. Express + MongoDB + Mongoose, JWT auth, MVC layering, deployable to Render free tier.

## Stack

- Node.js 18+, Express 4, TypeScript
- Mongoose 8 (MongoDB Atlas / local)
- JWT (`jsonwebtoken`) + bcrypt
- Zod for request validation
- helmet, cors, morgan, express-rate-limit
- pino + pino-pretty for logs
- node-cron for the monthly reset

## Layout

```
src/
  config/      env, db
  models/      User, Lender, Loan, IncomeEntry, ExpenseEntry, MonthlySnapshot, PlannedExpense
  services/    auth, lender, loan, income, expense, planned, engine, snapshot, export
  controllers/ thin HTTP handlers, one per resource
  routes/      Router definitions, mount under /api
  middlewares/ auth (JWT), errorHandler, validate (zod)
  validators/  zod schemas
  jobs/        monthlyResetJob (cron, 1st of month 00:05 IST)
  utils/       AppError, asyncHandler, dates, logger
  app.ts       Express factory
  index.ts     entrypoint (connect, bootstrap user, start cron, listen)
```

## Setup

```bash
cd /Users/subhojitdutta/Desktop/d/finflow-server
cp .env.example .env   # edit secrets, point MONGODB_URI at local or Atlas
npm install
npm run dev            # ts-node-dev, hot reload
```

Health: `GET http://localhost:4000/health` → `{ ok: true }`

The server bootstraps a single user from `SINGLE_USER_NAME` / `SINGLE_USER_PASSWORD` on first boot. Login:

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H 'content-type: application/json' \
  -d '{"name":"Owner","password":"changeme"}'
```

## API surface

All endpoints below `/api/*` (except `/auth/login`) require `Authorization: Bearer <jwt>`.

| Resource | Endpoint | Notes |
|---|---|---|
| Auth | `POST /auth/login` · `GET /auth/me` | login returns jwt |
| Lenders | `GET/POST /lenders` · `DELETE /lenders/:id` | block delete if open loans |
| Loans | `GET/POST /loans?closed=true|false` | recompute lender totals on create |
| Income | `GET/POST /income` | filter `?from&to` |
| Expenses | `GET/POST /expenses` · `DELETE /expenses/:id` | duplicate guard 30s; `?force=true` to override |
| Planned | `GET/POST /planned` · `PATCH/DELETE /planned/:id` | rent / bills / subscriptions |
| Insights | `GET /insights/dashboard` · `GET /insights/plan` · `GET /insights/freelance` · `GET /insights/snapshots` · `POST /insights/snapshots/capture` | engines |
| Settings | `GET/PATCH /settings` | name, monthlyIncomeDefault |
| Export | `GET /export/csv` | downloads ledger.csv |

## Engines

- **Real Balance** = totalIncome − totalExpense − emiObligation − overdue − plannedTotal − paydayPending (current month)
- **Priority** order PAYDAY → REVOLVING → INTEREST_ONLY → EMI, then by `dueDate`
- **12-month plan** simulates monthly surplus and allocates to top-priority loans first; reports `estimatedDebtFreeMonth`
- **Freelance target** = max(0, required − available) where required = emi + overdue + planned + payday pending
- **Monthly reset cron** runs at 00:05 IST on the 1st: captures previous month's `MonthlySnapshot`, computes EMI shortfalls and adds to each loan's `overdueAmount`

## Repayment validation

Mongoose `pre('validate')` on `ExpenseEntry`: when `isRepayment=true`, requires `lenderId` and `interestPaid + principalPaid === amount` (within 0.01). The same rule is enforced in the zod validator and in `expenseService.createExpense` before applying repayment to the loan.

Loan closure: `applyRepaymentToLoan` decrements `remainingPrincipal`; when ≤ 0 the loan is marked `isClosed=true` and further payments are rejected with 409.

## Deploy to Render

`render.yaml` is configured. From the Render dashboard: New → Blueprint → connect repo. Set the `MONGODB_URI`, `SINGLE_USER_NAME`, `SINGLE_USER_PASSWORD` env vars (the JWT secret is auto-generated). Free tier works.

Build: `npm install && npm run build` · Start: `npm start` · Health check: `/health`.

## Verification

1. `npm run dev` — server boots, "mongo connected" + "bootstrapped single user".
2. `POST /api/auth/login` returns a token.
3. `GET /api/insights/dashboard` returns zeros initially.
4. `POST /api/lenders` then `POST /api/loans`, then `POST /api/expenses` with `isRepayment` to see real balance change.
5. `POST /api/insights/snapshots/capture` and confirm a row in `MonthlySnapshot`.
