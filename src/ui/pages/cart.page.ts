import type { Locator, Page } from '@playwright/test';
import { Header } from '../components/header';
import type { Product } from '../data/products';
import { rowByName } from '../locators';

export class CartPage {
  static readonly path = '/cart.html';

  readonly header: Header;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = this.items.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async goto(): Promise<void> {
    await this.page.goto(CartPage.path);
  }

  item(product: Product): Locator {
    return rowByName(this.items, 'inventory-item-name', product.name);
  }

  async remove(product: Product): Promise<void> {
    await this.item(product).getByRole('button', { name: 'Remove' }).click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
