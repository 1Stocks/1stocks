# End-to-end tests

Playwright drives the Next.js app in a real browser. These tests cover what a person can click. They do not replace `npm test`, which runs the fast unit tests.

The suite starts its own server. You do not need `npm run dev` running first.

## Run everything

From the repository root:

```bash
npm run test:e2e
```

That command installs nothing by itself. The first time on a machine, install the browsers:

```bash
npm exec -w @1stocks/web -- playwright install --with-deps chromium webkit
```

`chromium` is the desktop project. `webkit` is the mobile Safari project, using an iPhone-sized viewport. Every spec runs in both.

The Playwright config builds `apps/web` and then runs `next start` on `http://127.0.0.1:3000`. A build takes longer than a reload. If a server is already listening on that address, a local run reuses it. Continuous integration always starts a fresh server.

## Run one spec

From the repository root:

```bash
npm exec -w @1stocks/web -- playwright test e2e/buy-flow.spec.ts
```

Add `--project=chromium` to skip the iPhone project while you are editing. Add `--debug` to step through a test, or use the UI runner:

```bash
npm run test:e2e:ui -w apps/web
```

HTML output is written to `apps/web/playwright-report/`. Open it with:

```bash
npm exec -w @1stocks/web -- playwright show-report
```

## How mocking works

The browser is not allowed to call Privy, LI.FI (`li.quest`), OpenAI, or a public Solana RPC. A shared fixture aborts those hosts and fails the test if one was requested.

Quotes, issuer analysis, holdings, and devnet balances are intercepted in the browser with `page.route`. The Next.js server never sees those requests, so it cannot call the upstream service.

Two checks do hit the local server on purpose:

- Invalid input, such as `amountIdrx=0` or a malformed wallet address. The route returns 400 before any provider client is constructed.
- A valid quote or balance when the provider environment variables are empty. The route returns 503 (`QUOTE_NOT_CONFIGURED` or `RPC_NOT_CONFIGURED`) and does not open a network connection.

The Playwright server is started with empty provider credentials. It also sets `NEXT_PUBLIC_E2E_FIXTURES=1`. That flag is read only by the browser bundle built for this server. With the flag on, a test can set an `e2e-session` cookie to `signed-out` or `signed-in`. The cookie helpers and the fake session live in `e2e/fixtures/app/`. The Next.js config aliases `@/features/account/session-provider` to that wrapper only when the flag is set, so a production build never compiles it. The signed-in cookie is a local stand-in: it does not create a Privy user, and its access token is the fixed string `e2e-fixture-token`. Do not set `NEXT_PUBLIC_E2E_FIXTURES` on a deployed environment.

`npm test`, `npm run check`, and `npm run build` do not run this suite. A Vercel build stays `npm install` and `npm run build`.

## Add a test

1. Pick the feature file in `apps/web/e2e/`, or add a new `name.spec.ts` next to the others. Keep the name English and not tied to one stock.
2. Import `test` and `expect` from `./fixtures/test`, not from `@playwright/test` directly. The wrapper blocks external services.
3. Prefer `getByRole`, `getByLabel`, and `getByText` with the Indonesian strings in `messages/id.json`. The default locale is Indonesian, stored in the `NEXT_LOCALE` cookie.
4. If the screen needs a quote or a wallet response, call `page.route` before `page.goto` and return JSON from the test. Copy the shape from `e2e/fixtures/quotes.ts` or an existing spec.
5. If the screen needs someone signed in, call `setFixtureSession(page.context(), "signed-in")` and `waitForFixture(page, "signed-in")` before clicking. Wait first: the fixture session replaces the guest session after the page loads, and that remounts the page.
6. Run that file until it passes on Chromium, then run it on both projects.

Signing a Solana devnet transfer is skipped. It needs a real Privy wallet and a devnet RPC. The spec covers the guest and signed-out gates instead.
