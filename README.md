# qa_automation_eval

Playwright + TypeScript test suite for the [QA automation evaluation](https://github.com/VictorCapitole/qa_automation_eval):
UI flows on [SauceDemo](https://www.saucedemo.com/) and a contract-style scenario against [PokeAPI](https://pokeapi.co/).

## Quick start

Requires Node.js 22+.

```bash
npm ci
npx playwright install
npm test
```

| Command              | What it runs                                      |
| -------------------- | ------------------------------------------------- |
| `npm test`           | Everything: UI in Chromium, Firefox, WebKit + API |
| `npm run test:ui`    | UI suite in all three browsers                    |
| `npm run test:api`   | API suite only                                    |
| `npm run test:smoke` | UI in Chromium + API — the fast feedback loop     |
| `npm run verify`     | Prettier, ESLint (type-checked rules), `tsc`      |
| `npm run report`     | Open the last HTML report                         |

Filter by requirement with tags, e.g. `npx playwright test --grep @req03`.

## Coverage

### Frontend — SauceDemo

| Requirement               | Spec                                                            | Tests                                                                                                       |
| ------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Req01 · Login             | [`login.spec.ts`](tests/ui/login.spec.ts)                       | successful login; rejected logins (locked-out, wrong password, unknown user, empty fields); protected route |
| Req02 · Add to cart       | [`add-to-cart.spec.ts`](tests/ui/add-to-cart.spec.ts)           | from the catalog; from the product page; several products; cart persists after reload                       |
| Req03 · Remove from cart  | [`remove-from-cart.spec.ts`](tests/ui/remove-from-cart.spec.ts) | from the cart page; from the catalog; removing the last item empties the cart                               |
| Req04 · Complete an order | [`checkout.spec.ts`](tests/ui/checkout.spec.ts)                 | end-to-end order; overview items and totals (subtotal, 8% tax, total); required shipping fields             |

### Backend — PokeAPI

[`pikachu.spec.ts`](tests/api/pikachu.spec.ts) maps one test to each statement of the scenario:

| Scenario statement                                                          | Test                                                                  |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Pikachu has two abilities                                                   | `has exactly two abilities`                                           |
| Each ability has a name, a url with expanded info, a hidden flag and a slot | `each ability has a name, a resolvable url, a hidden flag and a slot` |
| One ability is shared among more Pokémon than the other                     | `one ability is shared among more Pokémon than the other`             |
| Pikachu has over 100 moves                                                  | `knows more than 100 moves`                                           |
| Pikachu shares more than 10 moves with Electabuzz                           | `shares more than 10 moves with Electabuzz`                           |

## Design decisions

**Minimal setup per test.** The brief asks for focused tests with as little setup as possible, so:

- Login happens once, in the `setup` project ([`auth.setup.ts`](tests/ui/auth.setup.ts)), and is reused via `storageState`. Only the login spec starts anonymous.
- Tests that need items already in the cart declare it — `test.use({ cart: cartWith(backpack, bikeLight) })` — and the [fixture](src/ui/fixtures.ts) seeds SauceDemo's `cart-contents` entry into the storage state. Remove and checkout tests never click "Add to cart"; that behaviour is owned by Req02.
- Tests navigate straight to the page under test (`/cart.html`, `/checkout-step-one.html`) instead of clicking through the app.

**Locators.** `data-test` is registered as the test id attribute, so structure is located with `getByTestId` and actions with `getByRole` where the accessible name is meaningful (`Add to cart`, `Remove`). Product rows are matched by exact name, never by index.

**Page objects** expose locators and user-level actions only; assertions live in the specs, using web-first `expect` with auto-retry. No manual waits anywhere — `playwright/no-wait-for-timeout` is an error.

**Expected values are derived, not hard-coded.** Order totals are computed from the product catalog in integer cents ([`pricing.ts`](src/ui/data/pricing.ts)), so a price change in test data can't silently desync from the assertions.

**API contract at the boundary.** [`PokeApiClient`](src/api/poke-api.client.ts) checks each response status and parses the body with [Zod schemas](src/api/schemas.ts). Tests receive typed data, and a schema change fails with a precise message instead of an `undefined` deep inside an assertion. The ability url is followed as-is, which verifies it really points to the expanded info for the same ability.

**Stable against live data.** PokeAPI is a public dataset that keeps growing. Tests assert the relationships stated in the scenario (more than, shared, same slot) rather than today's exact counts; observed counts are attached to the report as annotations.

**Verified to fail.** Each area was checked by injecting a defect (wrong tax rate, broken cart seeding, impossible move threshold) and confirming the relevant tests go red. The full suite was also run 5× (`--repeat-each=5`) across all browsers with no flaky results.

## Project layout

```
src/
  env.ts                  URLs and credentials, overridable via environment variables
  ui/
    fixtures.ts           page-object fixtures + declarative cart seeding
    components/           shared UI pieces (header with the cart badge)
    pages/                login, inventory, product details, cart, checkout steps
    data/                 users, products, customers, price calculations
  api/
    poke-api.client.ts    typed client with status and schema checks
    schemas.ts            Zod models for the PokeAPI resources in use
tests/
  ui/                     auth.setup.ts + one spec per requirement
  api/                    PokeAPI scenario
```

## Configuration

| Variable              | Default                      |
| --------------------- | ---------------------------- |
| `SAUCE_DEMO_URL`      | `https://www.saucedemo.com`  |
| `SAUCE_DEMO_PASSWORD` | `secret_sauce` (public demo) |
| `POKE_API_URL`        | `https://pokeapi.co/api/v2/` |

On CI (`CI=true`) failed tests retry up to twice, and traces, screenshots and videos are kept for failures.

## CI

[GitHub Actions](.github/workflows/tests.yml) runs the static checks first, then each Playwright project as a separate matrix job, and uploads an HTML report per job.
