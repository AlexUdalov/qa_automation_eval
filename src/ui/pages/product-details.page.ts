import type { Locator, Page } from '@playwright/test';
import { Header } from '../components/header';
import type { Product } from '../data/products';

export class ProductDetailsPage {
  readonly header: Header;
  readonly name: Locator;
  readonly addToCartButton: Locator;
  readonly removeButton: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.name = page.getByTestId('inventory-item-name');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.removeButton = page.getByRole('button', { name: 'Remove' });
  }

  async goto(product: Product): Promise<void> {
    await this.page.goto(`/inventory-item.html?id=${product.id}`);
  }
}
