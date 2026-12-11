/**
 * Single source of truth for environment-dependent values.
 * Defaults target the public demo services; every value can be overridden from the shell or CI.
 */
export const env = {
  sauceDemoUrl: process.env.SAUCE_DEMO_URL ?? 'https://www.saucedemo.com',
  sauceDemoPassword: process.env.SAUCE_DEMO_PASSWORD ?? 'secret_sauce',
  pokeApiUrl: process.env.POKE_API_URL ?? 'https://pokeapi.co/api/v2/',
  /** Upper bound for a single PokeAPI response. Generous on purpose: it guards against hangs, not jitter. */
  pokeApiLatencyBudgetMs: Number(process.env.POKE_API_LATENCY_BUDGET_MS ?? 3_000),
  isCI: Boolean(process.env.CI),
} as const;

/** Storage state of an authenticated standard user, produced by the `setup` project. */
export const AUTH_STATE_PATH = '.auth/standard-user.json';
