import type { Locator } from '@playwright/test';

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Narrows a list of product rows to the one whose name matches exactly. */
export const rowByName = (rows: Locator, nameTestId: string, name: string): Locator =>
  rows.filter({
    has: rows
      .page()
      .getByTestId(nameTestId)
      .filter({
        hasText: new RegExp(`^${escapeRegExp(name)}$`),
      }),
  });
