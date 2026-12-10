import { loadEnvironment } from '../src/config/environment';

async function waitForHealth(): Promise<void> {
  const { baseUrl } = loadEnvironment();
  const deadline = Date.now() + 5 * 60_000;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseUrl}/web/login`, { signal: AbortSignal.timeout(3_000) });
      if (response.ok) {
        console.log(`Odoo pronto em ${baseUrl}`);
        return;
      }
    } catch {
      // Odoo pode levar alguns minutos para iniciar após a instalação do addon.
    }
    await new Promise((resolve) => setTimeout(resolve, 3_000));
  }

  throw new Error(`Odoo não ficou disponível em ${baseUrl} após cinco minutos. Consulte npm run infra:logs.`);
}

waitForHealth().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
