import { expect, type APIRequestContext } from '@playwright/test';
import type { z } from 'zod';
import { Ability, Pokemon } from './schemas';

/**
 * Thin, typed wrapper over PokeAPI.
 * Every response is checked for a 2xx status and validated against its schema,
 * so tests work with real types and a contract break fails loudly at the boundary.
 */
export class PokeApiClient {
  constructor(private readonly request: APIRequestContext) {}

  getPokemon(name: string): Promise<Pokemon> {
    return this.get(`pokemon/${name}`, Pokemon);
  }

  /** Accepts either an ability name or the absolute `url` PokeAPI links to it with. */
  getAbility(nameOrUrl: string): Promise<Ability> {
    return this.get(nameOrUrl.startsWith('http') ? nameOrUrl : `ability/${nameOrUrl}`, Ability);
  }

  private async get<Schema extends z.ZodType>(
    path: string,
    schema: Schema,
  ): Promise<z.infer<Schema>> {
    const response = await this.request.get(path);
    await expect(response, `GET ${response.url()}`).toBeOK();

    const parsed = schema.safeParse(await response.json());
    if (!parsed.success) {
      throw new Error(`Contract violation in GET ${response.url()}:\n${parsed.error.message}`);
    }
    return parsed.data;
  }
}
