# qa_automation_eval

Playwright + TypeScript test suite for the [QA automation evaluation](https://github.com/VictorCapitole/qa_automation_eval):
UI flows on [SauceDemo](https://www.saucedemo.com/) and a contract-style scenario against [PokeAPI](https://pokeapi.co/).

[![tests](https://github.com/AlexUdalov/qa_automation_eval/actions/workflows/tests.yml/badge.svg)](https://github.com/AlexUdalov/qa_automation_eval/actions/workflows/tests.yml)

**[Latest test report](https://alexudalov.github.io/qa_automation_eval/)** — published by CI after every run on `main` and nightly, including traces, screenshots and videos of any failure.

## Quick start

Requires Node.js 22+.

```bash
npm ci
npx playwright install
npm test
```

| Command               | What it runs                                           |
| --------------------- | ------------------------------------------------------ |
| `npm test`            | Everything: UI on desktop and mobile + API             |
| `npm run test:ui`     | UI suite in all five browser projects                  |
| `npm run test:mobile` | UI suite on Pixel 10 (Chromium) and iPhone 17 (WebKit) |
| `npm run test:api`    | API suite only                                         |
| `npm run test:smoke`  | UI in Chromium + API — the fast feedback loop          |
| `npm run verify`      | Prettier, ESLint (type-checked rules), `tsc`           |
| `npm run report`      | Open the last HTML report                              |

Filter by tag, e.g. `npx playwright test --grep @req03` or `--grep @known-defect`.

UI projects: `ui-chromium`, `ui-firefox`, `ui-webkit` (desktop) and `ui-mobile-chrome`, `ui-mobile-safari` (device emulation).

## Coverage

### Frontend — SauceDemo

| Requirement               | Spec                                                            | Tests                                                                                                       |
| ------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Req01 · Login             | [`login.spec.ts`](tests/ui/login.spec.ts)                       | successful login; rejected logins (locked-out, wrong password, unknown user, empty fields); protected route |
| Req02 · Add to cart       | [`add-to-cart.spec.ts`](tests/ui/add-to-cart.spec.ts)           | from the catalog; from the product page; several products; cart persists after reload                       |
| Req03 · Remove from cart  | [`remove-from-cart.spec.ts`](tests/ui/remove-from-cart.spec.ts) | from the cart page; from the catalog; removing the last item empties the cart                               |
| Req04 · Complete an order | [`checkout.spec.ts`](tests/ui/checkout.spec.ts)                 | end-to-end order; overview items and totals (subtotal, 8% tax, total); required shipping fields             |

#### Known defects

SauceDemo ships demo accounts with deliberate bugs. [`known-defects.spec.ts`](tests/ui/known-defects.spec.ts) describes the _correct_ behaviour for each and marks it `test.fail`:

| Account        | Defect                                                      | Requirement |
| -------------- | ----------------------------------------------------------- | ----------- |
| `problem_user` | "Add to cart" does nothing for some products                | Req02       |
| `problem_user` | Typing the last name overwrites the first name at checkout  | Req04       |
| `error_user`   | "Finish" throws a JavaScript error; the order is not placed | Req04       |

While a defect exists, its test is reported as an expected failure. Once it is fixed, the test turns red, which is the signal to drop the marker. Each one was checked to fail on the defect itself, not on its setup.

#### Demo accounts

Each account is used only where it tests something the others don't. Running every scenario under every account would multiply the suite without adding checks.

| Account                   | Used | Why                                                                                                 |
| ------------------------- | ---- | --------------------------------------------------------------------------------------------------- |
| `standard_user`           | yes  | baseline user for Req01–Req04                                                                       |
| `locked_out_user`         | yes  | rejected login (Req01)                                                                              |
| `problem_user`            | yes  | known defects in add to cart and checkout                                                           |
| `error_user`              | yes  | known defect in finishing an order                                                                  |
| `performance_glitch_user` | no   | behaves like `standard_user`; its delay did not reproduce reliably, so a timing test would be flaky |
| `visual_user`             | no   | differs only in appearance, which needs visual regression testing rather than functional assertions |

### Backend — PokeAPI

[`pikachu.spec.ts`](tests/api/pikachu.spec.ts) maps one test to each statement of the scenario:

| Scenario statement                                                          | Test                                                                  |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Pikachu has two abilities                                                   | `has exactly two abilities`                                           |
| Each ability has a name, a url with expanded info, a hidden flag and a slot | `each ability has a name, a resolvable url, a hidden flag and a slot` |
| One ability is shared among more Pokémon than the other                     | `one ability is shared among more Pokémon than the other`             |
| Pikachu has over 100 moves                                                  | `knows more than 100 moves`                                           |
| Pikachu shares more than 10 moves with Electabuzz                           | `shares more than 10 moves with Electabuzz`                           |

[`pokemon-lookup.spec.ts`](tests/api/pokemon-lookup.spec.ts) adds the checks around it: an unknown Pokémon returns 404, lookup by name and by Pokédex number return the same resource, and a response arrives within a latency budget.

## Design decisions

**Minimal setup per test.** The brief asks for focused tests with as little setup as possible, so:

- Login happens once, in the `setup` project ([`auth.setup.ts`](tests/ui/auth.setup.ts)), and is reused via `storageState`. Only the login spec starts anonymous.
- Tests that run as another account declare it — `test.use({ user: users.problem })` — and start with that session cookie, without the login form.
- Tests that need items already in the cart declare it — `test.use({ cart: cartWith(backpack, bikeLight) })` — and the [fixture](src/ui/fixtures.ts) seeds SauceDemo's `cart-contents` entry into the storage state. Remove and checkout tests never click "Add to cart"; that behaviour is owned by Req02.
- Tests navigate straight to the page under test (`/cart.html`, `/checkout-step-one.html`) instead of clicking through the app.

**Locators.** `data-test` is registered as the test id attribute, so structure is located with `getByTestId` and actions with `getByRole` where the accessible name is meaningful (`Add to cart`, `Remove`). Product rows are matched by exact name, never by index.

**Page objects** expose locators and user-level actions only; assertions live in the specs, using web-first `expect` with auto-retry. No manual waits anywhere — `playwright/no-wait-for-timeout` is an error.

**Expected values are derived, not hard-coded.** Order totals are computed from the product catalog in integer cents ([`pricing.ts`](src/ui/data/pricing.ts)), so a price change in test data can't silently desync from the assertions.

**API contract at the boundary.** [`PokeApiClient`](src/api/poke-api.client.ts) checks each response status and parses the body with [Zod schemas](src/api/schemas.ts). Tests receive typed data, and a schema change fails with a precise message instead of an `undefined` deep inside an assertion. The ability url is followed as-is, which verifies it really points to the expanded info for the same ability.

**Stable against live data.** PokeAPI is a public dataset that keeps growing. Tests assert the relationships stated in the scenario (more than, shared, same slot) rather than today's exact counts; observed counts are attached to the report as annotations. The latency budget is deliberately generous: it catches hangs, not network jitter.

**Verified to fail.** Each area was checked by injecting a defect (wrong tax rate, broken cart seeding, impossible move threshold) and confirming the relevant tests go red. The full suite was also run 5× (`--repeat-each=5`) across all browsers with no flaky results.

## Project layout

```
src/
  env.ts                  URLs and credentials, overridable via environment variables
  ui/
    fixtures.ts           page-object fixtures, declarative user and cart seeding
    session.ts            signed-in storage state for any demo account
    components/           shared UI pieces (header with the cart badge)
    pages/                login, inventory, product details, cart, checkout steps
    data/                 users, products, customers, price calculations
  api/
    poke-api.client.ts    typed client with status and schema checks
    schemas.ts            Zod models for the PokeAPI resources in use
tests/
  ui/                     auth.setup.ts, one spec per requirement, known defects
  api/                    PokeAPI scenario and lookup checks
```

## Configuration

| Variable                     | Default                      |
| ---------------------------- | ---------------------------- |
| `SAUCE_DEMO_URL`             | `https://www.saucedemo.com`  |
| `SAUCE_DEMO_PASSWORD`        | `secret_sauce` (public demo) |
| `POKE_API_URL`               | `https://pokeapi.co/api/v2/` |
| `POKE_API_LATENCY_BUDGET_MS` | `3000`                       |

On CI (`CI=true`) failed tests retry up to twice, and traces, screenshots and videos are kept for failures.

## CI

[GitHub Actions](.github/workflows/tests.yml) runs on every push to `main`, on pull requests and nightly, since the suite depends on live services that can change on their own.

1. Static checks: formatting, lint, type check.
2. All Playwright projects in one job, so authentication runs once and the HTML report covers everything.
3. On `main`, the report is published to [GitHub Pages](https://alexudalov.github.io/qa_automation_eval/), including when tests fail. It is also kept as a build artifact for 14 days.
