# voigt-erp-playwright-e2e

Projeto Playwright/TypeScript autônomo para validar a interface do Odoo Voigt. Ele mantém seus
testes, dependências, configuração, relatórios e documentação neste diretório. A única ligação com
o checkout Odoo é `VOIGT_ODOO_SOURCE_DIR`, isolada no arquivo `.env.infra` e usada exclusivamente
pelo Docker Compose como contexto de build da imagem de teste. O código Playwright só lê `.env.local`
e não importa, monta ou consulta o checkout.

## Requisitos

- Node.js 22 e npm;
- Docker Engine e Docker Compose v2;
- checkout local do Odoo para o build da imagem, configurado em `.env.infra`;
- primeira execução com rede para baixar imagens base e dependências npm.

## Configuração e execução

```bash
cp .env.example .env.local
cp .env.infra.example .env.infra
# Ajuste VOIGT_ODOO_SOURCE_DIR em .env.infra se os diretórios estiverem em outro local.
npm ci
npx playwright install chromium
npm run infra:up
npm run doctor:env
npm run test:local
```

`VOIGT_ODOO_SOURCE_DIR` aparece somente em `.env.infra`, lido pelos comandos Docker Compose; o
runner Playwright carrega apenas `.env.local`. O ambiente da suíte só aceita URL em `localhost` ou
`127.0.0.1` e `TEST_ENV=local`. `infra:up` constrói a imagem e inicia uma base de teste isolada.
`infra:down` remove apenas os containers e volumes desse projeto Compose. Nenhum cenário lê ou
altera arquivos do checkout. Após mudanças no código local do Odoo, recrie a base descartável com
`npm run infra:down` seguido de `npm run infra:up` para reinstalar o módulo atualizado.

```bash
npm run test:smoke
npm run test:recruitment
npm run test:ui                 # navegador visível
npm run typecheck
npm run report
npm run infra:logs
npm run infra:down              # remove a base descartável exclusiva da suíte
```

## Isolamento

O projeto tem dependências e execução separadas, com uma exceção documentada: o Compose usa o
caminho local em `VOIGT_ODOO_SOURCE_DIR` para construir a imagem Odoo. Esse caminho não é passado ao
runner nem aos testes. Não há bind mount do checkout em execução ou escrita de resultados fora
deste módulo. Os testes atuais são somente de leitura após o login. Use uma base local de teste,
nunca produção ou uma base com dados reais.
