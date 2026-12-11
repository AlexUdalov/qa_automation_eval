import { AUTH_STATE_PATH } from '../../src/env';
import { users } from '../../src/ui/data/users';
import { expect, test as setup } from '../../src/ui/fixtures';
import { InventoryPage } from '../../src/ui/pages/inventory.page';

setup('authenticate as the standard user', async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.login(users.standard);

  await expect(page).toHaveURL(InventoryPage.path);
  await page.context().storageState({ path: AUTH_STATE_PATH });
});
