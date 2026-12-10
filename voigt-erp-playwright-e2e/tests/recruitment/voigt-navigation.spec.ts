import { test, expect, openRecruitmentApp } from '../../src/fixtures/odoo';

test.describe('Processo Voigt', () => {
  test('expõe as entradas de RQ 077, RQ 006 e aptidão ocupacional', async ({ odooPage }) => {
    await openRecruitmentApp(odooPage);
    await expect(odooPage.getByText('Processo Voigt', { exact: true })).toBeVisible();
    await odooPage.getByText('Processo Voigt', { exact: true }).click();
    await expect(odooPage.getByText('Solicitações RQ 077', { exact: true })).toBeVisible();
    await expect(odooPage.getByText('Integração RQ 006', { exact: true })).toBeVisible();
    await expect(odooPage.getByText('Avaliações de aptidão', { exact: true })).toBeVisible();
  });

  test('abre a lista independente de solicitações de admissão', async ({ odooPage }) => {
    await openRecruitmentApp(odooPage);
    await odooPage.getByText('Processo Voigt', { exact: true }).click();
    await odooPage.getByText('Solicitações RQ 077', { exact: true }).click();
    await expect(odooPage.getByRole('button', { name: /novo|new/i })).toBeVisible();
    await expect(odooPage.locator('body')).toContainText(/solicitações de admissão/i);
  });

  test('abre Todas as candidaturas sem sair do Recrutamento', async ({ odooPage }) => {
    await openRecruitmentApp(odooPage);
    await odooPage.getByText(/candidaturas|applicants/i).first().click();
    await odooPage.getByText(/todas as candidaturas|all applicants/i).click();

    await expect(odooPage.locator('.o_list_view, .o_kanban_view').first()).toBeVisible();
    await expect(odooPage).not.toHaveURL(/\/mail/);
    await expect(odooPage.locator('body')).not.toContainText(/acesso negado|access denied/i);
  });

  test('abre a lista de integrações RQ 006', async ({ odooPage }) => {
    await openRecruitmentApp(odooPage);
    await odooPage.getByText('Processo Voigt', { exact: true }).click();
    await odooPage.getByText('Integração RQ 006', { exact: true }).click();

    await expect(odooPage.locator('.o_list_view, .o_kanban_view').first()).toBeVisible();
    await expect(odooPage.locator('body')).toContainText(/integração RQ 006/i);
  });

  test('abre a lista de solicitações de desligamento RQ 078', async ({ odooPage }) => {
    await openRecruitmentApp(odooPage);
    await odooPage.getByText('Processo Voigt', { exact: true }).click();
    await odooPage.getByText('Desligamentos RQ 078', { exact: true }).click();

    await expect(odooPage.locator('.o_list_view, .o_kanban_view').first()).toBeVisible();
    await expect(odooPage.locator('body')).toContainText(/solicitaç(?:ão|ões) de desligamento RQ 078/i);
  });
});
