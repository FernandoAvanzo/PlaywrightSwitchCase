# Guia de operação e execução

## 1. Preparar o runner

1. Instale Node.js 22, npm, Docker Engine e Docker Compose v2.
2. Copie `.env.example` para `.env.local` e `.env.infra.example` para `.env.infra`.
3. Configure `VOIGT_ODOO_SOURCE_DIR` no `.env.infra` para apontar ao checkout Odoo local e use as
   credenciais descartáveis de exemplo. Essa variável é lida pelo Compose, nunca pelo runner.
4. Instale dependências e Chromium:

```bash
npm ci
npx playwright install chromium
npm run doctor:env
```

O runner valida somente as variáveis de `.env.local` e imprime apenas URL e nome da base, nunca a
senha. A única ligação entre projetos é `VOIGT_ODOO_SOURCE_DIR` no `.env.infra`, usada como contexto
de build pelo Compose. Ela não é importada pelo TypeScript nem disponibilizada aos testes. O
Compose não monta o checkout no container; PostgreSQL e filestore são descartáveis e próprios do
módulo.

## 2. Iniciar a infraestrutura de teste

```bash
npm run infra:up
npm run infra:logs
```

O comando constrói uma imagem de teste usando o caminho `VOIGT_ODOO_SOURCE_DIR`, inicializa uma
base com `base`, `web`, `hr_recruitment` e `voigt_hr_recruitment`, em português e sem dados demo, e
aguarda a interface em `http://127.0.0.1:18069`. PostgreSQL e filestore usam volumes próprios da
suíte. Para incorporar mudanças locais do Odoo, rode `npm run infra:up` para reconstruir a imagem.
Para atualizar o módulo já instalado na base descartável, recrie a base com `npm run infra:down`
seguido de `npm run infra:up`.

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

Cada teste inicia sessão própria e não depende de login compartilhado entre arquivos. Os checks
atuais de navegação são somente de leitura e não avançam o processo de pessoas.

## 4. Relatórios e diagnóstico

- Terminal: resultado detalhado por teste.
- `playwright-report/`: relatório HTML; abra com `npm run report`.
- `test-results/junit.xml`: integração com CI.
- `test-results/artifacts/`: trace, screenshot e vídeo de falhas.

O trace inclui DOM, ações e possivelmente texto apresentado. Compartilhe somente artefatos
produzidos com dados sintéticos.

## 5. Operação dos cenários de RH

Os fluxos abaixo são roteiro de validação para uma base de teste descartável, não um guia para
operar contratações reais. Os passos correspondem a requisitos do PR e a comportamentos observados
nos casos Qure. Use exclusivamente usuários e candidatos fictícios.

### 5.1 Requisição RQ 077 e vaga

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

### 5.2 Candidatura, matriz e entrevistas

1. Crie uma candidatura sintética em vaga vinculada à RQ aprovada. Não use nome ou contato real.
2. Confira o checklist inicial, perfil de vaga e matriz de competências. O mapeamento inicial é
   conservador e deve ser verificado com RH antes de se tornar critério seletivo.
3. Em uma etapa configurada com gate de matriz, deixe adesão sem resposta e tente avançar; confira
   o bloqueio. Depois escolha Atende e avance. Para exceção, confirme que justificativa é requerida.
4. Crie avaliações RH e técnica; registre decisão e confira resumo da avaliação mais recente. Não
   use texto de parecer com dado pessoal sensível.
5. Se executar QAE, confirme revisão vigente e perfil escolar antes. O exemplo de 70/100 é somente
   aritmético e fictício; não cadastre respostas reais.

### 5.3 Checklist e aptidão ocupacional

1. No checklist, registre recebimento e depois verificação de cada item obrigatório. Dispensa exige
   justificativa e item verificado/dispensado é protegido contra exclusão.
2. Solicite avaliação de aptidão pelo fluxo autorizado. O profissional designado registra somente
   Apto/Inapto, sem diagnóstico, exame, laudo ou prontuário.
3. Tente sair da conferência de admissão com item obrigatório pendente ou resultado diferente de
   Apto; avance somente quando os requisitos estiverem satisfeitos.
4. A restrição de acesso precisa ser validada com os papéis ocupacionais; a documentação de
   requisitos concede à Saúde Ocupacional acesso ao modelo restrito, sem ACL direta para
   `hr.applicant`.

### 5.4 Proposta e resultado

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

## 6. Limpeza e limitações

`npm run infra:down` remove o Compose e os volumes descartáveis desta suíte. Não executa comandos
no checkout Odoo, nem altera banco ou filestore de outra infraestrutura.

- Confirmar as revisões vigentes da PO 017, RQ 006/052/077/078/079/081 e TAB 01 antes de validar
  critérios de negócio. Os materiais consultados podem estar em análise.
- A ordem e os gates dos estágios são configuração do administrador; o addon não cria o pipeline.
- PO 017 e RQ 006 divergem sobre a data da primeira avaliação da integração. O padrão inicial do
  addon é 15 dias e requer decisão empresarial.
- Faça UAT com papéis aprovados e base sintética. A suíte não substitui aceite de RH, DP, Qualidade,
  Saúde Ocupacional ou Segurança.
