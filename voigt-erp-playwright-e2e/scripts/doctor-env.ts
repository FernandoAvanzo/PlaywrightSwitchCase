import { loadEnvironment } from '../src/config/environment';

const env = loadEnvironment();
console.log(`Ambiente válido: ${env.TEST_ENV}`);
console.log(`Odoo local: ${env.baseUrl}`);
console.log(`Banco exclusivo: ${env.ODOO_DATABASE}`);
console.log('A senha não é exibida.');
