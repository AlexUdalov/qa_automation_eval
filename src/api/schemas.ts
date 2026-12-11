import { z } from 'zod';

/** PokeAPI's `{ name, url }` reference to another resource. */
export const NamedResource = z.object({
  name: z.string().min(1),
  url: z.url(),
});

export const PokemonAbilitySlot = z.object({
  ability: NamedResource,
  is_hidden: z.boolean(),
  slot: z.number().int().positive(),
});

export const Pokemon = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  abilities: z.array(PokemonAbilitySlot),
  moves: z.array(z.object({ move: NamedResource })),
});

export const Ability = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  pokemon: z.array(
    z.object({
      is_hidden: z.boolean(),
      slot: z.number().int().positive(),
      pokemon: NamedResource,
    }),
  ),
});

export type Pokemon = z.infer<typeof Pokemon>;
export type PokemonAbilitySlot = z.infer<typeof PokemonAbilitySlot>;
export type Ability = z.infer<typeof Ability>;
