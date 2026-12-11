import { products } from '../../src/ui/data/products';
import { formatPrice } from '../../src/ui/data/pricing';
import { expect, test } from '../../src/ui/fixtures';

test.describe('Req02 · Add a product to the cart', { tag: '@req02' }, () => {
  const { backpack, bikeLight, onesie } = products;

  test('from the catalog', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(backpack);

    await expect(inventoryPage.removeButton(backpack)).toBeVisible();
    await expect(inventoryPage.header.cartBadge).toHaveText('1');

    await inventoryPage.header.openCart();
    await expect(cartPage.itemNames).toHaveText([backpack.name]);
    await expect(cartPage.item(backpack).getByTestId('item-quantity')).toHaveText('1');
    await expect(cartPage.item(backpack).getByTestId('inventory-item-price')).toHaveText(
      formatPrice(backpack),
    );
  });

  test('from the product details page', async ({ productDetailsPage, cartPage }) => {
    await productDetailsPage.goto(bikeLight);
    await expect(productDetailsPage.name).toHaveText(bikeLight.name);

    await productDetailsPage.addToCartButton.click();

    await expect(productDetailsPage.removeButton).toBeVisible();
    await expect(productDetailsPage.header.cartBadge).toHaveText('1');

    await productDetailsPage.header.openCart();
    await expect(cartPage.itemNames).toHaveText([bikeLight.name]);
  });

  test('several products accumulate in the cart', async ({ inventoryPage, cartPage }) => {
    const selection = [backpack, bikeLight, onesie];

    await inventoryPage.goto();
    await inventoryPage.addToCart(...selection);

    await expect(inventoryPage.header.cartBadge).toHaveText(String(selection.length));

    await inventoryPage.header.openCart();
    await expect(cartPage.itemNames).toHaveText(selection.map(({ name }) => name));
  });

  test('cart survives a page reload', async ({ page, inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(backpack);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');

    await page.reload();

    await expect(inventoryPage.header.cartBadge).toHaveText('1');
    await expect(inventoryPage.removeButton(backpack)).toBeVisible();
  });
});
