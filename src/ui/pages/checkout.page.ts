import type { Locator, Page } from '@playwright/test';
import { Header } from '../components/header';
import type { Customer } from '../data/customers';

/** Step one: shipping information. */
export class CheckoutInformationPage {
  static readonly path = '/checkout-step-one.html';

  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.error = page.getByTestId('error');
  }

  async goto(): Promise<void> {
    await this.page.goto(CheckoutInformationPage.path);
  }

  async submit(customer: Partial<Customer>): Promise<void> {
    await this.firstName.fill(customer.firstName ?? '');
    await this.lastName.fill(customer.lastName ?? '');
    await this.postalCode.fill(customer.postalCode ?? '');
    await this.continueButton.click();
  }
}

/** Step two: order review with totals. */
export class CheckoutOverviewPage {
  static readonly path = '/checkout-step-two.html';

  readonly itemNames: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;

  constructor(page: Page) {
    this.itemNames = page.getByTestId('inventory-item-name');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}

/** Final confirmation screen. */
export class CheckoutCompletePage {
  static readonly path = '/checkout-complete.html';

  readonly header: Header;
  readonly confirmation: Locator;

  constructor(page: Page) {
    this.header = new Header(page);
    this.confirmation = page.getByTestId('complete-header');
  }
}
