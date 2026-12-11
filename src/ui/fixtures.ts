import { readFile } from 'node:fs/promises';
import { test as base, type BrowserContextOptions } from '@playwright/test';
import type { Product } from './data/products';
import type { Credentials } from './data/users';
import { CartPage } from './pages/cart.page';
import {
  CheckoutCompletePage,
  CheckoutInformationPage,
  CheckoutOverviewPage,
} from './pages/checkout.page';
import { InventoryPage } from './pages/inventory.page';
import { LoginPage } from './pages/login.page';
import { ProductDetailsPage } from './pages/product-details.page';
import { signedInAs } from './session';

type StorageState = Exclude<BrowserContextOptions['storageState'], string | undefined>;

/**
 * Products that are already in the cart when the test starts.
 * Seeded straight into localStorage, so tests about removing items or checking out
 * don't spend steps (or flakiness) on adding them through the UI.
 *
 * Wrapped in an object on purpose: `test.use()` treats a bare array as a `[value, options]` tuple.
 */
export interface CartSeed {
  readonly products: readonly Product[];
}

export const cartWith = (...products: Product[]): CartSeed => ({ products });

interface UiOptions {
  cart: CartSeed;
  /**
   * Starts the test signed in as this user instead of the project's default session.
   * Use this rather than overriding `storageState` directly, which would bypass cart seeding.
   */
  user: Credentials | undefined;
}

interface UiFixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  checkoutInformationPage: CheckoutInformationPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
}

const CART_STORAGE_KEY = 'cart-contents';

async function loadStorageState(state: string | StorageState): Promise<StorageState> {
  return typeof state === 'string'
    ? (JSON.parse(await readFile(state, 'utf8')) as StorageState)
    : state;
}

function withCart(state: StorageState, origin: string, { products }: CartSeed): StorageState {
  const cartEntry = { name: CART_STORAGE_KEY, value: JSON.stringify(products.map(({ id }) => id)) };
  const others = state.origins.filter((entry) => entry.origin !== origin);
  const current = state.origins.find((entry) => entry.origin === origin)?.localStorage ?? [];
  return {
    ...state,
    origins: [
      ...others,
      {
        origin,
        localStorage: [...current.filter(({ name }) => name !== CART_STORAGE_KEY), cartEntry],
      },
    ],
  };
}

export const test = base.extend<UiOptions & UiFixtures>({
  cart: [cartWith(), { option: true }],
  user: [undefined, { option: true }],

  storageState: async ({ storageState, cart, user, baseURL }, use) => {
    const session = user ? signedInAs(user) : storageState;
    if (cart.products.length === 0 || session === undefined || baseURL === undefined) {
      await use(session);
      return;
    }
    const state = await loadStorageState(session);
    await use(withCart(state, new URL(baseURL).origin, cart));
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  productDetailsPage: async ({ page }, use) => {
    await use(new ProductDetailsPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutInformationPage: async ({ page }, use) => {
    await use(new CheckoutInformationPage(page));
  },
  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },
  checkoutCompletePage: async ({ page }, use) => {
    await use(new CheckoutCompletePage(page));
  },
});

export { expect } from '@playwright/test';
