import { test as base } from '@playwright/test';
import { PokeApiClient } from './poke-api.client';

export const test = base.extend<{ pokeApi: PokeApiClient }>({
  pokeApi: async ({ request }, use) => {
    await use(new PokeApiClient(request));
  },
});

export { expect } from '@playwright/test';
