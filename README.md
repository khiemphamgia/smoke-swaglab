# Smoke test Swag Labs (Playwright + TypeScript)

Bo 8 kiem thu smoke cho https://www.saucedemo.com, viet theo Page Object Model.

## Chay
```
npm install
npx playwright install
npx playwright test                       # 3 trinh duyet: chromium, firefox, webkit
SAUCE_USER=problem_user npx playwright test   # chay cung bo voi problem_user
npx playwright show-report
npx playwright show-trace test-results/<thu-muc>/trace.zip
```
Mat khau secret_sauce la mat khau demo cong khai. Voi ung dung that, dung bien moi truong / GitHub Secrets.

## Cau truc
- `pages/` LoginPage, InventoryPage, CartPage, CheckoutPage (locator `data-test` + thao tac nghiep vu)
- `tests/smoke.spec.ts` 8 kiem thu
- `.github/workflows/playwright.yml` chay tren GitHub Actions, tai bao cao HTML tu Artifacts
