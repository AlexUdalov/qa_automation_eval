import { customers } from '../../src/ui/data/customers';
import { products } from '../../src/ui/data/products';
import { users } from '../../src/ui/data/users';
import { cartWith, expect, test } from '../../src/ui/fixtures';
import { CheckoutCompletePage, CheckoutOverviewPage } from '../../src/ui/pages/checkout.page';

/**
 * SauceDemo ships demo accounts with intentional defects. Each test below states the
 * *correct* behaviour and is marked `test.fail`, so it:
 *   - passes while the defect is present (the report shows it as an expected failure),
 *   - turns red as soon as the defect is fixed, prompting removal of the marker.
 * This documents the defects and shows that the suite's assertions detect them.
 */
test.describe('Known defects', { tag: '@known-defect' }, () => {
  test.describe('problem_user', () => {
    test.use({ user: users.problem });

    test.fail(
      'can add the Bolt T-Shirt to the cart',
      { annotation: { type: 'defect', description: 'Req02: "Add to cart" does nothing' } },
      async ({ inventoryPage }) => {
        await inventoryPage.goto();
        await inventoryPage.addToCart(products.boltTShirt);

        await expect(inventoryPage.header.cartBadge).toHaveText('1');
      },
    );

    test.fail(
      'keeps the last name typed at checkout',
      {
        annotation: {
          type: 'defect',
          description: 'Req04: typing the last name overwrites the first name field',
        },
      },
      async ({ checkoutInformationPage }) => {
        await checkoutInformationPage.goto();
        await checkoutInformationPage.lastName.fill(customers.default.lastName);

        await expect(checkoutInformationPage.lastName).toHaveValue(customers.default.lastName);
      },
    );
  });

  test.describe('error_user', () => {
    test.use({ user: users.error, cart: cartWith(products.backpack) });

    test.fail(
      'can finish the order',
      {
        annotation: {
          type: 'defect',
          description: 'Req04: "Finish" throws a JavaScript error and the order is not placed',
        },
      },
      async ({ page, checkoutOverviewPage }) => {
        await page.goto(CheckoutOverviewPage.path);
        await expect(checkoutOverviewPage.itemNames).toHaveText([products.backpack.name]);

        await checkoutOverviewPage.finish();

        await expect(page).toHaveURL(CheckoutCompletePage.path);
      },
    );
  });
});
