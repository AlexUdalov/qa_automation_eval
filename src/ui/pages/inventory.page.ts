import type { Locator, Page } from '@playwright/test';
import { Header } from '../components/header';
import type { Product } from '../data/products';
import { rowByName } from '../locators';

export class InventoryPage {
  static readonly path = '/inventory.html';

  readonly header: Header;
  readonly title: Locator;
  readonly items: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
  }

  async goto(): Promise<void> {
    await this.page.goto(InventoryPage.path);
  }

  item(product: Product): Locator {
    return rowByName(this.items, 'inventory-item-name', product.name);
  }

  addToCartButton(product: Product): Locator {
    return this.item(product).getByRole('button', { name: 'Add to cart' });
  }

  removeButton(product: Product): Locator {
    return this.item(product).getByRole('button', { name: 'Remove' });
  }

  async addToCart(...items: Product[]): Promise<void> {
    for (const product of items) {
      await this.addToCartButton(product).click();
    }
  }

  async remove(product: Product): Promise<void> {
    await this.removeButton(product).click();
  }
}
