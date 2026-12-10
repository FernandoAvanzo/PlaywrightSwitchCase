# Arquitetura do módulo

## Separação entre projetos

`voigt-erp-playwright-e2e` mantém dependências npm, configuração, fixtures, testes, relatórios e
documentação próprios. Há uma única ligação intencional com o checkout do Odoo:
`VOIGT_ODOO_SOURCE_DIR`, no arquivo Compose-only `.env.infra`. O Compose usa essa variável somente
como contexto para construir a imagem Odoo de teste.

```text
.env.infra: VOIGT_ODOO_SOURCE_DIR ──> Docker Compose/build ──> imagem Odoo
                                                                  │
.env.local ──> Playwright ── HTTP ─────────────────────────────────┘
     │
     └── teste, relatórios e artefatos permanecem neste módulo
```

O runner TypeScript carrega somente `.env.local`; não lê `VOIGT_ODOO_SOURCE_DIR`, não importa
arquivos do checkout e não recebe o caminho como configuração de teste. `.env.infra` é separado e
carregado somente pelos comandos Compose. O checkout não é montado nos containers em execução, e
nenhum relatório é gravado fora do módulo. Essa variável de build é a única exceção ao isolamento
entre projetos.

## Camadas

- `src/config`: validação das variáveis do runner e da URL local do Odoo;
- `src/fixtures`: login isolado por teste e navegação pelo seletor de aplicativos;
- `tests/smoke`: disponibilidade da interface e autenticação;
- `tests/recruitment`: navegação de Recrutamento e Processo Voigt;
- `infra`: Compose que constrói a imagem pelo caminho explicitamente configurado e cria PostgreSQL
  e filestore descartáveis;
- `scripts`: diagnóstico do runner e espera pelo health do Odoo;
- `docs`: operação, matriz e relatório de execução.

## Isolamento

- Cada teste recebe contexto de navegador novo e não depende do estado em memória de outro teste.
- Os cenários atuais são somente de leitura após autenticar; não criam candidato, aprovação,
  funcionário ou solicitação persistente.
- PostgreSQL e filestore têm volumes exclusivos do projeto Compose. `infra:down` remove somente
  esses recursos da suíte.
- Testes futuros com mutação devem usar massa sintética, preparo próprio por teste e limpeza
  controlada antes de habilitar paralelismo.
- O runner só aceita hosts locais. Não conecte a produção ou uma base com dados reais.
- HTML, JUnit, traces, screenshots e vídeos são gerados dentro do módulo e podem conter conteúdo da
  interface; use somente dados sintéticos.
