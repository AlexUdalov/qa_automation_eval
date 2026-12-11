import { users, type Credentials } from '../../src/ui/data/users';
import { expect, test } from '../../src/ui/fixtures';
import { InventoryPage } from '../../src/ui/pages/inventory.page';

test.describe('Req01 · Login', { tag: '@req01' }, () => {
  // Every test here starts as an anonymous visitor.
  test.use({ storageState: { cookies: [], origins: [] } });

  test('standard user lands on the product catalog', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(users.standard);

    await expect(page).toHaveURL(InventoryPage.path);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  const rejectedLogins: { scenario: string; credentials: Credentials; error: string }[] = [
    {
      scenario: 'locked-out user',
      credentials: users.lockedOut,
      error: 'Epic sadface: Sorry, this user has been locked out.',
    },
    {
      scenario: 'wrong password',
      credentials: { ...users.standard, password: 'not-the-password' },
      error: 'Epic sadface: Username and password do not match any user in this service',
    },
    {
      scenario: 'unknown user',
      credentials: { ...users.standard, username: 'ghost_user' },
      error: 'Epic sadface: Username and password do not match any user in this service',
    },
    {
      scenario: 'empty username',
      credentials: { ...users.standard, username: '' },
      error: 'Epic sadface: Username is required',
    },
    {
      scenario: 'empty password',
      credentials: { ...users.standard, password: '' },
      error: 'Epic sadface: Password is required',
    },
  ];

  for (const { scenario, credentials, error } of rejectedLogins) {
    test(`rejects ${scenario}`, async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.login(credentials);

      await expect(loginPage.error).toHaveText(error);
      await expect(page).toHaveURL('/');
    });
  }

  test('anonymous visitor cannot open the catalog directly', async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    await inventoryPage.goto();

    await expect(page).toHaveURL('/');
    await expect(loginPage.error).toHaveText(
      `Epic sadface: You can only access '${InventoryPage.path}' when you are logged in.`,
    );
  });
});
