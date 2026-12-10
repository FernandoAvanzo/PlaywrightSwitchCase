import { expect, test as base, type Page } from '@playwright/test';
import { loadEnvironment } from '../config/environment';

const env = loadEnvironment();

async function login(page: Page): Promise<void> {
  await page.goto(`/web/login?db=${encodeURIComponent(env.ODOO_DATABASE)}`);
  await page.getByLabel(/e-?mail/i).fill(env.ODOO_ADMIN_LOGIN);
  await page.getByLabel(/password|senha/i).fill(env.ODOO_ADMIN_PASSWORD);
  await page.getByRole('button', { name: /entrar/i }).click();
  await expect(page).not.toHaveURL(/\/web\/login/);
  await expect(page.locator('body')).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/erro de servidor/i);
}

export const test = base.extend<{ odooPage: Page }>({
  odooPage: async ({ page }, use) => {
    await login(page);
    await use(page);
  }
});

export async function openRecruitmentApp(page: Page): Promise<void> {
  await page.getByRole('button', { name: /apps/i }).click();
  await page.getByText(/^(recrutamento|recruitment)$/i).click();
}

export { expect };
