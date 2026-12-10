# Guia de operação e execução

## 1. Preparar ambiente

1. Instale Node.js 22, npm, Docker e Docker Compose v2.
2. Entre em `voigt-erp-playwright-e2e` e copie `.env.example` para `.env.local`.
3. Confirme `VOIGT_ODOO_SOURCE_DIR` aponta para `voigt-erp-by-odoo` e `ODOO_BASE_URL` aponta para
   loopback. O caminho relativo de exemplo assume os dois repositórios irmãos em `~/Projects`.
4. Mantenha `ODOO_DATABASE=voigt_playwright`, as portas exclusivas e `TEST_ENV=local`. Os guards do
   runner rejeitam hosts externos.
5. Instale dependências e Chromium:

```bash
npm ci
npx playwright install chromium
npm run doctor:env
```

O diagnóstico valida as variáveis e imprime apenas URL e nome da base, nunca a senha.

## 2. Construir e inicializar Odoo

```bash
npm run infra:up
npm run infra:logs
```

O primeiro `infra:up` constrói o Dockerfile do checkout do ERP e inicia um serviço PostgreSQL
dedicado. O serviço `init` instala base, web, `hr_recruitment` e `voigt_hr_recruitment` sem dados
demo; só após sucesso o Odoo web fica disponível. O comando aguarda até cinco minutos pela URL de
health e falha com instrução para consultar logs se a aplicação não iniciar. O startup pode levar
alguns minutos na primeira compilação. Acesse `http://127.0.0.1:18069/web/login` e use a conta
`admin`/`admin` da base local. Essa credencial padrão existe somente na base descartável. Se trocar a
senha pela interface, atualize
`ODOO_ADMIN_PASSWORD` em `.env.local` para que o runner acompanhe a troca.

Se o checkout mudar, rode `npm run infra:up` novamente para reconstruir a imagem. Não monte o
checkout como volume no container. Os dados locais persistem até `npm run infra:down`.

## 3. Executar cenários

```bash
npm run test:smoke
npm run test:recruitment
npm run test:local
npm run typecheck
```

Para depuração visual: `npm run test:ui`. Para executar um caso por nome:

```bash
npx playwright test -g 'exibe o aplicativo de Recrutamento'
```

Cada teste inicia sessão própria; não dependa de login compartilhado entre arquivos. Os quatro
casos iniciais validam autenticação e navegação e não avançam o processo de pessoas.

## 4. Relatórios e diagnóstico

- Terminal: resultado detalhado por teste.
- `playwright-report/`: relatório HTML; abra com `npm run report`.
- `test-results/junit.xml`: integração com CI.
- `test-results/artifacts/`: trace, screenshot e vídeo de falhas.
- `npm run infra:logs`: logs dos serviços isolados.

O trace inclui DOM, ações e possivelmente texto apresentado. Compartilhe somente artefatos
produzidos com dados sintéticos.

## 5. Encerrar e limpar

```bash
npm run infra:down
```

Esse comando derruba apenas o projeto Compose `voigt-erp-playwright` e apaga seus volumes nomeados
(PostgreSQL e filestore). Não reutilize recursos da suíte para outro propósito. A pasta do ERP não
é apagada nem modificada pelo comando.

## 6. Operação dos cenários de RH

Os fluxos abaixo são roteiro de validação para uma base local descartável, não um guia para operar
contratações reais. Os passos correspondem ao tutorial e aos comportamentos registrados no relatório
do addon. Use exclusivamente usuários e candidatos fictícios.

### 6.1 Requisição RQ 077 e vaga

1. Acesse **Recrutamento > Processo Voigt > Solicitações RQ 077 > Novo**.
2. Escolha empresa e departamento de teste; selecione uma vaga ativa compatível ou crie vaga de
   demonstração pelo seletor `Criar e editar…`. Não publique a vaga.
3. Informe quantidade 1, contratação Efetivo, motivo Aumento do quadro, justificativa sintética,
   jornada e referência não salarial; deixe substituído vazio.
4. Salve e confira que a RQ está Rascunho, que a vaga aparece na aba Vagas e que não há auditoria de
   aprovação. Envie para aprovação e confirme o estado inicial.
5. Com usuários autorizados, aprove setor e diretoria na ordem; verifique ator, data e estado. Para
   exercício com conta Administrator, o addon permite a exceção técnica, mas uso real requer papéis
   separados conforme política da empresa.
6. Altere um dado material de RQ aprovada e confira reabertura para Rascunho e remoção das
   aprovações anteriores.

### 6.2 Candidatura, matriz e entrevistas

1. Crie uma candidatura sintética em vaga vinculada à RQ aprovada. Não use nome ou contato real.
2. Confira o checklist inicial, perfil de vaga e matriz de competências. O mapeamento inicial é
   conservador e deve ser verificado com RH antes de se tornar critério seletivo.
3. Em uma etapa configurada com gate de matriz, deixe adesão sem resposta e tente avançar; confira
   o bloqueio. Depois escolha Atende e avance. Para exceção, confirme que justificativa é requerida.
4. Crie avaliações RH e técnica; registre decisão e confira resumo da avaliação mais recente. Não
   use texto de parecer com dado pessoal sensível.
5. Se executar QAE, confirme revisão vigente e perfil escolar antes. O exemplo de 70/100 é somente
   aritmético e fictício; não cadastre respostas reais.

### 6.3 Checklist e aptidão ocupacional

1. No checklist, registre recebimento e depois verificação de cada item obrigatório. Dispensa exige
   justificativa e item verificado/dispensado é protegido contra exclusão.
2. Solicite avaliação de aptidão pelo fluxo autorizado. O profissional designado registra somente
   Apto/Inapto, sem diagnóstico, exame, laudo ou prontuário.
3. Tente sair da conferência de admissão com item obrigatório pendente ou resultado diferente de
   Apto; avance somente quando os requisitos estiverem satisfeitos.
4. A restrição de acesso precisa ser validada com os papéis ocupacionais; o relatório concede à
   Saúde Ocupacional acesso ao modelo restrito, sem ACL direta para `hr.applicant`.

### 6.4 Proposta e resultado

1. Aceite: use **Aceitar proposta e contratar**. Confira empregado Odoo vinculado, única etapa
   contratada configurada como Integração RQ 006 e uma integração criada. Não crie empregado nem
   mova para hired manualmente.
2. Recusa: use **Recusar proposta e enviar ao banco de talentos**, selecionando motivo e banco.
   Confirme que não surgiu empregado nem RQ 006.
3. Na integração de exercício, preencha treinamentos, líder/anjo fictício, requisitos de perfil e
   EPIs; aprove PRÁTICO e confira autoria/data.
4. Avalie as nove habilidades e dez atitudes antes de Efetivar ou Acompanhar/adequar. Use somente
   notas sintéticas.
5. RQ 078 é um fluxo separado; exija aprovações de diretoria e RH/DP por pessoas distintas e
   aplique o desligamento nativo de Odoo antes do estado Encerrado.

## 7. Limpeza de dados de exercício

Preferencialmente, recrie a base do zero com `npm run infra:down` e `npm run infra:up`. Isso limpa
candidaturas, anexos, empregados, auditoria, filas cron e filestore. Para a suíte automatizada
futura, implementaremos limpeza por fixture apenas para modelos que possam ser removidos sem
quebrar referências de auditoria. Não reutilize uma base com dados reais.

## 8. Limitações e pontos de validação

- Confirmar as revisões vigentes da PO 017, RQ 006/052/077/078/079/081 e TAB 01 antes de validar
  critérios de negócio. O relatório indica que parte dos formulários disponíveis estava em análise.
- A ordem e os gates dos estágios são configuração do administrador; o addon não cria o pipeline.
- PO 017 e RQ 006 divergem sobre a data da primeira avaliação da integração. O padrão inicial do
  addon é 15 dias e requer decisão empresarial.
- Faça UAT com papéis aprovados e base sintética. A suíte não substitui aceite de RH, DP, Qualidade,
  Saúde Ocupacional ou Segurança.
