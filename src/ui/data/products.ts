export interface Product {
  /** Catalog id used by SauceDemo in URLs and in the `cart-contents` localStorage entry. */
  readonly id: number;
  readonly name: string;
  readonly priceCents: number;
}

export const products = {
  backpack: { id: 4, name: 'Sauce Labs Backpack', priceCents: 29_99 },
  bikeLight: { id: 0, name: 'Sauce Labs Bike Light', priceCents: 9_99 },
  boltTShirt: { id: 1, name: 'Sauce Labs Bolt T-Shirt', priceCents: 15_99 },
  fleeceJacket: { id: 5, name: 'Sauce Labs Fleece Jacket', priceCents: 49_99 },
  onesie: { id: 2, name: 'Sauce Labs Onesie', priceCents: 7_99 },
} as const satisfies Record<string, Product>;
