import { customers, type Customer } from '../../src/ui/data/customers';
import { orderSummaryFor } from '../../src/ui/data/pricing';
import { products } from '../../src/ui/data/products';
import { cartWith, expect, test } from '../../src/ui/fixtures';
import {
  CheckoutCompletePage,
  CheckoutInformationPage,
  CheckoutOverviewPage,
} from '../../src/ui/pages/checkout.page';

test.describe('Req04 · Complete an order', { tag: '@req04' }, () => {
  const order = [products.backpack, products.bikeLight];

  test.describe('with products in the cart', () => {
    test.use({ cart: cartWith(...order) });

    test('customer places the order end to end', async ({
      page,
      cartPage,
      checkoutInformationPage,
      checkoutOverviewPage,
      checkoutCompletePage,
    }) => {
      await cartPage.goto();
      await cartPage.checkout();

      await expect(page).toHaveURL(CheckoutInformationPage.path);
      await checkoutInformationPage.submit(customers.default);

      await expect(page).toHaveURL(CheckoutOverviewPage.path);
      await checkoutOverviewPage.finish();

      await expect(page).toHaveURL(CheckoutCompletePage.path);
      await expect(checkoutCompletePage.confirmation).toHaveText('Thank you for your order!');
      await expect(checkoutCompletePage.header.cartBadge).toBeHidden();
    });

    test('overview lists the ordered products with correct totals', async ({
      checkoutInformationPage,
      checkoutOverviewPage,
    }) => {
      const expected = orderSummaryFor(order);

      await checkoutInformationPage.goto();
      await checkoutInformationPage.submit(customers.default);

      await expect(checkoutOverviewPage.itemNames).toHaveText(order.map(({ name }) => name));
      await expect(checkoutOverviewPage.subtotal).toHaveText(`Item total: ${expected.subtotal}`);
      await expect(checkoutOverviewPage.tax).toHaveText(`Tax: ${expected.tax}`);
      await expect(checkoutOverviewPage.total).toHaveText(`Total: ${expected.total}`);
    });
  });

  const missingFields: { field: keyof Customer; error: string }[] = [
    { field: 'firstName', error: 'Error: First Name is required' },
    { field: 'lastName', error: 'Error: Last Name is required' },
    { field: 'postalCode', error: 'Error: Postal Code is required' },
  ];

  for (const { field, error } of missingFields) {
    test(`shipping information requires ${field}`, async ({ page, checkoutInformationPage }) => {
      await checkoutInformationPage.goto();
      await checkoutInformationPage.submit({ ...customers.default, [field]: '' });

      await expect(checkoutInformationPage.error).toHaveText(error);
      await expect(page).toHaveURL(CheckoutInformationPage.path);
    });
  }
});
