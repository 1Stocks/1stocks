# Agent code standards (1stocks)

Rules for structure, separation, state, and forms in `apps/web`. Folder inventory and theme live in [README.md](README.md). Architecture boundaries: [docs/architecture/tokenized-equities.md](docs/architecture/tokenized-equities.md).

## Mental model

Route → feature root files → API in `src/services/` → shapes in `src/types/` → domain in `packages/core` (ask before changing packages).

## Code separation

```
app/**/page.tsx           → thin route (params, notFound, metadata)
features/<name>/          → screen composition + hook
src/services/*.service.ts → browser HTTP to /api/*
app/api/**/route.ts       → handlers
src/server/               → server-only wiring (secrets)
packages/core|shared|asset-catalog → no React
```

- Put code in the narrowest layer that can own it.
- Shared UI used by 2+ **features** → `src/components/common`. shadcn → `src/components/ui`.
- Client HTTP modules live only under `src/services/` (never under a feature root).

## Unit recipe (recursive)

A **unit** is a folder with the same shape at the feature and at every nested UI level:

```txt
<unit>/
  index.ts                 # re-export public symbols
  <unit>.tsx               # or <unit>-page.tsx at feature root
  use-<unit>.ts            # only when this unit owns state
  <unit>.constants.ts      # only when needed
  model/                   # feature root only: schema, reducer, private helpers
  components/              # child units only (never mix with this unit's own files)
    child-unit/
      index.ts
      child-unit.tsx
      components/          # deeper children when needed
```

**Lazy application**

1. Leaf → `name/name.tsx` + `index.ts`. No empty `components/`, no empty hook.
2. Local state or constants → add `use-name.ts` / `name.constants.ts` beside the view.
3. Child units → add `components/` and nest with the same recipe.
4. Shared by 2+ parents **inside one feature** → lift to the nearest common `components/` (usually the feature’s).
5. `model/` stays on the **feature** for schema/reducer/non-UI helpers unless a child truly owns non-UI logic.

### Feature root

```txt
features/<name>/
  index.ts
  <name>-page.tsx
  use-<name>.ts              # when interactive
  <name>.constants.ts        # when needed
  model/
  components/                # nested units (not a flat dump of .tsx files)
```

Simple screens (`home`, `help`, `history`) may be `index.ts` + `*-page.tsx` only.

Example (`buy-stock`):

```txt
components/
  stock-detail/
    stock-detail.tsx
    components/
      amount-form/
      offer-summary/
      stock-overview/
  compare-step/
    compare-step.tsx
    components/
      …
  fee-breakdown/             # shared by several steps
  request-error/
  trading-header/
```

- Group by **capability** (`buy-stock`, `portfolio`), not audience.
- Layouts come from App Router folders (`(dashboard)/layout.tsx`).
- Named exports; kebab-case files; export the page from `index.ts`.
- i18n: same keys in `messages/id.json` and `messages/en.json`.

`devnet-demo` (`/demo-devnet`) is a **Solana testnet wallet transfer demo** (worthless SPL tokens). It is not stock trading and has no `*.service.ts` — signing stays in `model/`.

## Services and types

- `src/services/endpoint.constant.ts` — **base paths only** (`QUOTES`, `ANALYSIS`, `WALLET`).
- Each `*.service.ts` builds full URLs and query strings from that base (fe-acara style).
- `src/types/` — API/app DTOs used at the web boundary.
- Import domain contracts from `@1stocks/shared`; do not copy them into `src/types`.

## State management

| Kind                          | Tool                         | Where                                       |
| ----------------------------- | ---------------------------- | ------------------------------------------- |
| Server/async HTTP data        | TanStack Query               | feature `use-*.ts`                          |
| Multi-step UI flow            | `useReducer` + typed steps   | `model/*-reducer.ts`, wired from `use-*.ts` |
| Simple local UI               | `useState`                   | unit hook or leaf                           |
| Cross-tree within one feature | React Context                | feature provider                            |
| App-wide client wiring        | existing `app/providers.tsx` | extend only when global                     |

Hook owns queries/mutations; presentational units take props. Secrets and ranking stay in `src/server` / `packages/core`.

## Before push

From the repo root, in this order, on the changes you are about to push:

1. `npm run format:check` — when it fails, `npm run format` the reported files and run the check again until it passes.
2. `npm run lint` — fix every reported issue, then run it again until it passes.
3. `npm test` — fix every failure, then run it again until it passes.

Push only after all three pass. A failure in a later step means the earlier steps still have to pass on the fixed tree.

## Form validation

- Zod schemas in `features/<name>/model/*-schema.ts`.
- `react-hook-form` + `zodResolver`; types via `z.infer`.
- Validation messages are **i18n keys**, not English prose in the schema.
