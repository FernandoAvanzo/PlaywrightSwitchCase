# Relatório de execução E2E — Processo Voigt

**Data:** 10/12/2026  
**Módulo:** `voigt-erp-playwright-e2e`  
**Resultado:** aprovado — 7 testes Playwright passaram.

## Ambiente

- Infraestrutura iniciada pelo Compose deste módulo com `npm run infra:up`.
- Odoo disponível e saudável em `http://127.0.0.1:18069`.
- PostgreSQL exclusivo da suíte em `127.0.0.1:25432`; banco `voigt_playwright`.
- Inicialização instalou 50 módulos, incluindo `voigt_hr_recruitment`.
- Imagem executada: `voigt-erp-playwright-odoo:local`, reconstruída pelo Compose do módulo usando `VOIGT_ODOO_SOURCE_DIR` definido somente em `.env.infra`. O checkout não foi montado no container.
- HEAD do checkout usado como contexto de build: `c8918907866` (árvore de trabalho limpa). A imagem informa `org.opencontainers.image.revision=local-uncommitted`; por isso registramos o HEAD verificado junto com o rótulo da imagem.

## Verificações

| Comando | Resultado |
|---|---|
| `npm run doctor:env` | Aprovado; ambiente local e configuração válidos. |
| `npm run wait:health` | Aprovado; Odoo respondeu em `127.0.0.1:18069`. |
| `npm run typecheck` | Aprovado. |
| `npm run test:local -- --workers=1` | Aprovado; 7/7 testes passaram em 15,0 s. |

### Cenários aprovados

1. Exibe entradas para RQ 077, RQ 006 e aptidão ocupacional no Processo Voigt.
2. Abre a lista independente de solicitações RQ 077.
3. Abre **Todas as candidaturas**, permanece na interface de Recrutamento e não apresenta erro de acesso.
4. Abre a lista de integrações RQ 006.
5. Abre a lista de solicitações de desligamento RQ 078.
6. Autentica e carrega a interface Odoo em português.
7. Exibe o aplicativo Recrutamento no seletor de aplicativos.

## Observações e limites

- O teste de **Todas as candidaturas** valida a navegação e a ausência de erro no banco isolado. O cenário de regressão multempresa do Qure também exige um registro legado de candidatura vinculado a uma vaga de outra empresa; essa massa não existe na base descartável da suíte e não foi simulada nesta execução.
- A primeira inicialização revelou que o serviço `init` precisava compartilhar o volume de filestore com o serviço Odoo. O Compose foi corrigido para montar o mesmo volume nos dois serviços; a base e o filestore descartáveis foram recriados antes da execução final. Na execução final serializada não houve erros de arquivos ausentes no filestore.
- Logs do Odoo mostram conflitos transitórios de serialização durante atualização de configurações de sessão/presença, seguidos por retentativas. Não houve falha nos testes, e Odoo/PostgreSQL permaneceram saudáveis.
- A infraestrutura Compose e seus volumes próprios permanecem ativos para nova execução. `npm run infra:down` remove somente esses recursos da suíte.
- Nenhum arquivo do checkout do Odoo foi alterado. `VOIGT_ODOO_SOURCE_DIR` é a única ligação entre projetos: Compose usa o valor para construir a imagem; o runner e os testes só carregam `.env.local` e não têm acesso a essa variável. O HEAD foi registrado porque o rótulo de revisão na imagem está como `local-uncommitted`.

## Evidências locais

- Relatório HTML: `playwright-report/`.
- Resultado JUnit: `test-results/junit.xml`.
- Artefatos de falha: `test-results/artifacts/` (não houve falhas nesta execução).
- Matriz de cenários: [MATRIZ_CENARIOS.md](MATRIZ_CENARIOS.md).
