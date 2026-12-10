import { test, expect } from '../../src/fixtures/odoo';

test.describe('Acesso inicial ao Odoo', () => {
  test('autentica e carrega a interface web em português', async ({ odooPage }) => {
    await expect(odooPage.getByRole('button', { name: /apps/i })).toBeVisible();
    await expect(odooPage).toHaveURL(/\/odoo/);
  });

  test('exibe o aplicativo de Recrutamento', async ({ odooPage }) => {
    await odooPage.getByRole('button', { name: /apps/i }).click();
    await expect(odooPage.getByText(/^(recrutamento|recruitment)$/i)).toBeVisible();
  });
});
