import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

// Tai khoan co the doi qua bien moi truong de chay cung bo voi problem_user:
//   SAUCE_USER=problem_user npx playwright test
const USER = process.env.SAUCE_USER ?? 'standard_user';
const PASS = process.env.SAUCE_PASS ?? 'secret_sauce'; // mat khau demo cong khai

const BACKPACK = 'sauce-labs-backpack';
const BIKE_LIGHT = 'sauce-labs-bike-light';

test.describe('Smoke test Swag Labs', () => {
  let login: LoginPage;
  let inventory: InventoryPage;
  let cart: CartPage;
  let checkout: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    login = new LoginPage(page);
    inventory = new InventoryPage(page);
    cart = new CartPage(page);
    checkout = new CheckoutPage(page);
    await login.open();
  });

  test('1. Dang nhap thanh cong', async () => {
    await login.loginAs(USER, PASS);
    await inventory.expectLoaded();
  });

  test('2. Tai khoan bi khoa bi tu choi', async ({ page }) => {
    await login.loginAs('locked_out_user', PASS);
    await login.expectError('locked out');
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('3. Sai mat khau bi tu choi', async ({ page }) => {
    await login.loginAs('standard_user', 'sai_mat_khau');
    await login.expectError('do not match');
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('4. Sap xep gia thap -> cao', async () => {
    await login.loginAs(USER, PASS);
    await inventory.sortBy('lohi');
    const prices = await inventory.priceValues();
    expect(prices.length).toBeGreaterThan(1);
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('5. Them 2 san pham, gio hien 2', async () => {
    await login.loginAs(USER, PASS);
    await inventory.addToCart(BACKPACK);
    await inventory.addToCart(BIKE_LIGHT);
    await expect(inventory.cartBadge).toHaveText('2');
    await inventory.openCart();
    await cart.expectItemCount(2);
  });

  test('6. Xoa san pham khoi gio', async () => {
    await login.loginAs(USER, PASS);
    await inventory.addToCart(BACKPACK);
    await inventory.addToCart(BIKE_LIGHT);
    await inventory.openCart();
    await cart.removeItem(BACKPACK);
    await cart.expectItemCount(1);
  });

  test('7. Thanh toan thieu Postal Code bao loi', async () => {
    await login.loginAs(USER, PASS);
    await inventory.addToCart(BACKPACK);
    await inventory.openCart();
    await cart.checkout();
    await checkout.fillInfo('An', 'Nguyen', '');
    await checkout.continue();
    await expect(checkout.error).toContainText('Postal Code is required');
  });

  test('8. Mua hang dau-cuoi, kiem tra tong tien', async () => {
    await login.loginAs(USER, PASS);
    await inventory.addToCart(BACKPACK);
    await inventory.addToCart(BIKE_LIGHT);
    await inventory.openCart();
    await cart.checkout();
    await checkout.fillInfo('An', 'Nguyen', '700000');
    await checkout.continue();
    // 29,99 + 9,99 = 39,98 ; thue 8% = 3,20 ; tong 43,18
    await checkout.expectTotals('$39.98', '$3.20', '$43.18');
    await checkout.finish();
    await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
  });
});
