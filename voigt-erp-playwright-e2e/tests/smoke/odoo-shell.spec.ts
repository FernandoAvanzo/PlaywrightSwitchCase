import { test, expect } from '../../src/fixtures/odoo';

test.describe('Acesso inicial ao Odoo', () => {
  test('autentica e carrega a interface web em português', async ({ odooPage }) => {
    await expect(odooPage.locator('body')).toContainText(/applications|aplicativos|recruitment|recrutamento/i);
    await expect(odooPage).toHaveURL(/\/web/);
  });

  test('exibe o aplicativo de Recrutamento', async ({ odooPage }) => {
    await expect(odooPage.getByText(/^(recrutamento|recruitment)$/i).first()).toBeVisible();
  });
});
