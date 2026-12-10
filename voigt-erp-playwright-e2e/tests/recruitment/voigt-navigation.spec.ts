import { test, expect } from '../../src/fixtures/odoo';

test.describe('Processo Voigt', () => {
  test('expõe as entradas de RQ 077, RQ 006 e aptidão ocupacional', async ({ odooPage }) => {
    await odooPage.getByText(/^(recrutamento|recruitment)$/i).first().click();
    await expect(odooPage.getByText('Processo Voigt', { exact: true })).toBeVisible();
    await odooPage.getByText('Processo Voigt', { exact: true }).click();
    await expect(odooPage.getByText('Solicitações RQ 077', { exact: true })).toBeVisible();
    await expect(odooPage.getByText('Integração RQ 006', { exact: true })).toBeVisible();
    await expect(odooPage.getByText('Avaliações de aptidão', { exact: true })).toBeVisible();
  });

  test('abre a lista independente de solicitações de admissão', async ({ odooPage }) => {
    await odooPage.getByText(/^(recrutamento|recruitment)$/i).first().click();
    await odooPage.getByText('Processo Voigt', { exact: true }).click();
    await odooPage.getByText('Solicitações RQ 077', { exact: true }).click();
    await expect(odooPage.getByRole('button', { name: /novo|new/i })).toBeVisible();
    await expect(odooPage.locator('body')).toContainText(/solicitações de admissão/i);
  });
});
