import { setTimeout as delay } from 'node:timers/promises';
import { loadEnvironment } from '../src/config/environment';

async function waitForHealth(): Promise<void> {
  const env = loadEnvironment();
  const deadline = Date.now() + 5 * 60_000;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${env.baseUrl}/web/login`, { signal: AbortSignal.timeout(3_000) });
      if (response.ok) {
        console.log(`Odoo pronto em ${env.baseUrl}`);
        return;
      }
    } catch {
      // A aplicação pode levar alguns minutos para inicializar a base de teste.
    }
    await delay(3_000);
  }

  throw new Error(`Odoo não ficou disponível em ${env.baseUrl} após cinco minutos. Consulte npm run infra:logs.`);
}

void waitForHealth();
