import { expect, test } from '../../src/api/fixtures';

/**
 * Scenario: Pikachu's abilities and moves, as exposed by PokeAPI.
 *
 * Assertions describe relationships from the scenario rather than snapshot counts,
 * so the suite keeps passing as the public dataset grows while still catching real breaks.
 * Observed values are attached as annotations to keep the report informative.
 */
test.describe('PokeAPI · Pikachu', { tag: '@api' }, () => {
  test('has exactly two abilities', async ({ pokeApi }) => {
    const pikachu = await pokeApi.getPokemon('pikachu');

    expect(pikachu.abilities.map(({ ability }) => ability.name).sort()).toEqual([
      'lightning-rod',
      'static',
    ]);
  });

  test('each ability has a name, a resolvable url, a hidden flag and a slot', async ({
    pokeApi,
  }) => {
    const { abilities } = await pokeApi.getPokemon('pikachu');
    // Guards against a vacuous pass: the per-ability checks below would not run on an empty list.
    expect(abilities).toHaveLength(2);

    // Shape (name: string, url: URL, is_hidden: boolean, slot: positive int) is enforced by the schema.
    expect(new Set(abilities.map(({ slot }) => slot)).size, 'slots are unique').toBe(
      abilities.length,
    );

    for (const { ability, is_hidden, slot } of abilities) {
      await test.step(`${ability.name} (slot ${slot}, hidden: ${is_hidden})`, async () => {
        expect(ability.url).toMatch(/\/ability\/\d+\/$/);

        const details = await pokeApi.getAbility(ability.url);
        expect(details.name, 'url points to the same ability').toBe(ability.name);
        expect(details.pokemon, 'expanded info lists Pikachu in the same slot').toContainEqual(
          expect.objectContaining({
            is_hidden,
            slot,
            pokemon: expect.objectContaining({ name: 'pikachu' }),
          }),
        );
      });
    }
  });

  test('one ability is shared among more Pokémon than the other', async ({ pokeApi }) => {
    const { abilities } = await pokeApi.getPokemon('pikachu');

    const holders = await Promise.all(
      abilities.map(async ({ ability }) => {
        const details = await pokeApi.getAbility(ability.url);
        return { name: details.name, count: details.pokemon.length };
      }),
    );
    for (const { name, count } of holders) {
      test.info().annotations.push({ type: 'holders', description: `${name}: ${count} Pokémon` });
    }

    const counts = holders.map(({ count }) => count);
    expect(counts).toHaveLength(2);
    const [first, second] = counts;
    expect(first, 'the two abilities have different numbers of holders').not.toBe(second);
  });

  test('knows more than 100 moves', async ({ pokeApi }) => {
    const { moves } = await pokeApi.getPokemon('pikachu');
    const distinctMoves = new Set(moves.map(({ move }) => move.name));
    test.info().annotations.push({ type: 'moves', description: String(distinctMoves.size) });

    expect(distinctMoves.size).toBeGreaterThan(100);
  });

  test('shares more than 10 moves with Electabuzz', async ({ pokeApi }) => {
    const [pikachu, electabuzz] = await Promise.all([
      pokeApi.getPokemon('pikachu'),
      pokeApi.getPokemon('electabuzz'),
    ]);

    const electabuzzMoves = new Set(electabuzz.moves.map(({ move }) => move.name));
    const shared = pikachu.moves
      .map(({ move }) => move.name)
      .filter((name) => electabuzzMoves.has(name));
    test.info().annotations.push({ type: 'shared moves', description: String(shared.length) });

    expect(shared.length).toBeGreaterThan(10);
  });
});
