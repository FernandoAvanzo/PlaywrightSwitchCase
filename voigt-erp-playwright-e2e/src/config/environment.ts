import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: '.env.local' });

const schema = z.object({
  TEST_ENV: z.enum(['local']).default('local'),
  ODOO_BASE_URL: z.string().url().default('http://127.0.0.1:18069'),
  ODOO_ADMIN_LOGIN: z.string().min(1).default('admin'),
  ODOO_ADMIN_PASSWORD: z.string().min(1),
  ODOO_DATABASE: z.string().min(1).default('voigt_playwright')
});

export type TestEnvironment = z.infer<typeof schema>;

export function loadEnvironment(): TestEnvironment & { baseUrl: string } {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('\n');
    throw new Error(`Configuração inválida. Copie .env.example para .env.local e corrija:\n${details}`);
  }

  const baseUrl = new URL(parsed.data.ODOO_BASE_URL);
  if (!['127.0.0.1', 'localhost'].includes(baseUrl.hostname)) {
    throw new Error(`A suíte aceita somente Odoo local; host recebido: ${baseUrl.hostname}`);
  }
  if (parsed.data.TEST_ENV !== 'local') {
    throw new Error('A suíte inicial não permite execução fora de TEST_ENV=local.');
  }

  return { ...parsed.data, baseUrl: baseUrl.toString().replace(/\/$/, '') };
}
