import { products } from '../../src/ui/data/products';
import { cartWith, expect, test } from '../../src/ui/fixtures';

test.describe('Req03 · Remove a product from the cart', { tag: '@req03' }, () => {
  const { backpack, bikeLight } = products;

  test.describe('with two products in the cart', () => {
    test.use({ cart: cartWith(backpack, bikeLight) });

    test('removing one from the cart page keeps the other', async ({ cartPage }) => {
      await cartPage.goto();
      await expect(cartPage.itemNames).toHaveText([backpack.name, bikeLight.name]);

      await cartPage.remove(backpack);

      await expect(cartPage.itemNames).toHaveText([bikeLight.name]);
      await expect(cartPage.header.cartBadge).toHaveText('1');
    });

    test('removing one from the catalog restores its add button', async ({ inventoryPage }) => {
      await inventoryPage.goto();
      await expect(inventoryPage.header.cartBadge).toHaveText('2');

      await inventoryPage.remove(backpack);

      await expect(inventoryPage.addToCartButton(backpack)).toBeVisible();
      await expect(inventoryPage.removeButton(bikeLight)).toBeVisible();
      await expect(inventoryPage.header.cartBadge).toHaveText('1');
    });
  });

  test.describe('with one product in the cart', () => {
    test.use({ cart: cartWith(backpack) });

    test('removing the last product empties the cart', async ({ cartPage }) => {
      await cartPage.goto();
      await expect(cartPage.items).toHaveCount(1);

      await cartPage.remove(backpack);

      await expect(cartPage.items).toHaveCount(0);
      await expect(cartPage.header.cartBadge).toBeHidden();
    });
  });
});
