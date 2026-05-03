# Architecture notes

## MVC layering

```
HTTP request
  → routes/*Routes.ts          (Router, validate middleware)
    → controllers/*Controller  (thin, parses req, returns json)
      → services/*Service      (business rules, mongoose queries)
        → models/*              (Mongoose schemas + pre-validate hooks)
```

Controllers never import Mongoose directly. Services never read `req`/`res`. This is the contract — keep it.

## Engine module map

| Engine | File | Function |
|---|---|---|
| Real balance + next action | `services/engineService.ts` | `computeDashboard()` |
| Priority ordering | `services/engineService.ts` | `PRIORITY` map + sort inside `computeDashboard` |
| 12-month plan | `services/engineService.ts` | `buildTwelveMonthPlan()` |
| Freelance target | `services/engineService.ts` | `freelanceTarget()` |
| Snapshot capture | `services/snapshotService.ts` | `captureSnapshot()` |
| Monthly reset | `services/snapshotService.ts` | `runMonthlyReset()` (called by cron) |
| Loan closure | `services/loanService.ts` | `closeLoanIfPaid()` |
| Lender totals | `services/lenderService.ts` | `recomputeLenderTotals()` |
| Duplicate guard | `services/expenseService.ts` | `createExpense({force})`, 30s window |
| CSV export | `services/exportService.ts` | `buildLedgerCsv()` |

## Validation: defense in depth

1. **Zod** at the edge (`middlewares/validate` + `validators/index.ts`) — rejects malformed bodies before they reach a service.
2. **Service** layer — additional cross-document checks (e.g. lender exists, loan is not closed).
3. **Mongoose** schema — last line: required, min, enum, and `pre('validate')` for the repayment split rule.

## Errors

`AppError` is the single error contract. Throwing `AppError.conflict('...')` produces a 409 with `{ error: { code: 'CONFLICT', message } }`. The handler also catches `ZodError` and maps it to 400.

## Cron

Runs in-process via `node-cron` on Render. For multi-instance deployments (you're on free tier, so a single dyno) move this to a separate worker or use Mongo's `findOneAndUpdate` with a lock document.

## Env

`config/env.ts` is the only place that reads `process.env`. Everything else imports from there.
