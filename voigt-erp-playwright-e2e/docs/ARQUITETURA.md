# Arquitetura do submódulo

## Escopo

`voigt-erp-playwright-e2e` é um projeto Playwright/TypeScript independente da raiz e dos demais
submódulos. Tem dependências npm, configuração de execução, infraestrutura local, relatórios,
variáveis e documentação próprias. O arquivo `settings.gradle.kts` apenas registra o diretório no
projeto multiprojeto para navegação da IDE; Gradle não executa a suíte.

O repositório `voigt-erp-by-odoo` é usado somente como contexto Docker para construir a imagem da
aplicação alvo. O Compose, o PostgreSQL, os volumes, as credenciais de teste e o navegador ficam
sob controle deste módulo. Não há bind mount do checkout no container em execução e nenhum arquivo
do alvo é escrito pelo runner.

```text
Playwright (este módulo)
        │ HTTP local :18069
        ▼
Imagem Odoo construída do checkout alvo ─── PostgreSQL próprio :15432
        │
        └── base voigt_playwright + filestore exclusivo
```

O `--project-name voigt-erp-playwright` fixa o namespace de containers e volumes. As portas estão
presas a `127.0.0.1` e não conflitam com as portas padrão dos outros módulos. `infra:down` remove
somente o Compose desse nome e seus volumes nomeados. Não use esse comando contra uma stack cujo
nome tenha sido sobrescrito manualmente.

## Camadas do módulo

- `src/config`: validação de ambiente e guard local;
- `src/fixtures`: login Odoo por teste, reaproveitando a fixture isolada `page` do Playwright;
- `tests/smoke`: disponibilidade da interface e autenticação;
- `tests/recruitment`: navegação inicial do Processo Voigt;
- `infra`: Compose e configuração exclusiva do Odoo;
- `scripts`: diagnóstico antes da execução;
- `docs`: manual operacional e rastreabilidade dos cenários.

## Isolamento e repetibilidade

- Cada teste recebe contexto de navegador novo e não depende de estado em memória de outro teste.
- Os testes iniciais são somente de leitura após autenticar; não criam candidato, aprovação,
  funcionário ou solicitação persistente.
- Os futuros testes com mutação devem usar registros sintéticos identificáveis pelo prefixo
  `PW-VOIGT`, preparo próprio por teste e remoção/arquivamento em `finally` ou fixture de escopo de
  teste. Não compartilhar uma candidatura entre cenários.
- A base `voigt_playwright` e seus volumes são exclusivos e descartáveis. Não conecte esta suíte a
  HML ou produção. A configuração verifica hostname local antes de exportar baseURL.
- A imagem alvo é imutável durante a execução; para incorporar mudanças locais do Odoo, reconstrua
  a imagem com `npm run infra:up`.
- O checkout alvo consultado durante a elaboração contém mudanças locais não commitadas. Registre o
  commit e confira `git status` no checkout Odoo antes de usar a imagem como evidência de regressão;
  a imagem representa exatamente os arquivos presentes no contexto de build naquele momento.

## Diagnóstico

Saídas Playwright ficam no próprio módulo em `test-results/` e `playwright-report/`; o relatório
HTML e JUnit nunca são escritos na raiz ou no checkout do Odoo. Trace, screenshot e vídeo são
preservados somente em caso de falha. Esses artefatos podem conter nomes e conteúdo da interface:
use apenas base sintética e não os publique com dados reais.

## Referências de desenho

- Monorepo local: módulos autônomos com `package.json`, `playwright.config.ts`, `infra/`, `scripts/`,
  `tests/` e `docs/` próprios, conforme `ms-payment-playwright-e2e` e
  `ms-voucher-playwright-e2e`.
- O relatório de implementação do addon documenta a integração, dependências, gates de etapa,
  perfis, permissões e requisitos ainda sujeitos à validação de RH/DP e Qualidade.
- Playwright recomenda isolamento por Browser Context, locators resilientes e auto-waiting. Os
  detalhes estão nos links oficiais registrados em [matriz](MATRIZ_CENARIOS.md).
