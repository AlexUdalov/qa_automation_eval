import { env } from '../../src/env';
import { expect, test } from '../../src/api/fixtures';

test.describe('PokeAPI · Pokémon lookup', { tag: '@api' }, () => {
  test('returns 404 for an unknown Pokémon', async ({ request }) => {
    const response = await request.get('pokemon/not-a-real-pokemon');

    expect(response.status()).toBe(404);
  });

  test('resolves the same Pokémon by name and by Pokédex number', async ({ pokeApi }) => {
    const [byName, byNumber] = await Promise.all([
      pokeApi.getPokemon('pikachu'),
      pokeApi.getPokemon('25'),
    ]);

    expect(byNumber).toEqual(byName);
  });

  test(`responds within ${env.pokeApiLatencyBudgetMs} ms`, async ({ request }) => {
    const startedAt = performance.now();
    const response = await request.get('pokemon/pikachu');
    const elapsedMs = Math.round(performance.now() - startedAt);
    test.info().annotations.push({ type: 'latency', description: `${elapsedMs} ms` });

    await expect(response).toBeOK();
    expect(elapsedMs).toBeLessThan(env.pokeApiLatencyBudgetMs);
  });
});
