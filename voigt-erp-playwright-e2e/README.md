# voigt-erp-playwright-e2e

Suíte independente de testes E2E de interface para o processo de Recrutamento Voigt no Odoo.
O módulo usa o checkout do `voigt-erp-by-odoo` somente como contexto para construir a imagem da
aplicação. Playwright, configurações, banco PostgreSQL, execução, relatórios e dados de teste ficam
neste submódulo.

## Requisitos

- Node.js 22 e npm;
- Docker Engine e Docker Compose v2;
- checkout local do Odoo Voigt, configurado por `VOIGT_ODOO_SOURCE_DIR`;
- primeira execução com rede para baixar imagens e dependências.

## Instalação e execução local

```bash
cd voigt-erp-playwright-e2e
cp .env.example .env.local
npm ci
npx playwright install chromium
npm run infra:up
npm run doctor:env
npm run test:local
```

O primeiro `infra:up` constrói a imagem do Odoo a partir do checkout configurado, inicia um
PostgreSQL exclusivo, inicializa uma base descartável com `hr_recruitment` e
`voigt_hr_recruitment`. O serviço Odoo sobe após essa inicialização. A interface fica em
<http://localhost:18069> por padrão. A conta local inicial é `admin`/`admin`. Ela serve somente para
essa base descartável; se a senha for alterada na interface, atualize `ODOO_ADMIN_PASSWORD` em
`.env.local` antes de rodar os testes.

```bash
npm run test:smoke
npm run test:recruitment
npm run test:ui                 # navegador visível
npm run report
npm run infra:logs
npm run infra:down              # remove somente recursos deste compose, incluindo o volume local
```

Os comandos devem ser executados no diretório deste submódulo. Não há comando de execução global
na raiz. `infra:down` remove o volume de banco de dados exclusivo da suíte; não use um nome de
projeto Compose diferente ao derrubar a infraestrutura.

## Configuração

Copie `.env.example` para `.env.local`. Nunca commite `.env.local`. Os cenários usam somente o
ambiente local e recusam outras URLs. Veja [guia de operação](docs/GUIA_OPERACAO.md) e
[matriz de cenários](docs/MATRIZ_CENARIOS.md).

## Estrutura

```text
voigt-erp-playwright-e2e/
├── infra/                  # Compose isolado e arquivo de configuração do Odoo
├── scripts/                # validação de ambiente
├── tests/                  # specs independentes por domínio
├── docs/                   # operação, cenários e decisões em pt-BR
├── package.json
└── playwright.config.ts
```
