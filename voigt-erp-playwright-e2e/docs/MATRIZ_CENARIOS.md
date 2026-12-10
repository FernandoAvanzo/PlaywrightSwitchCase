# Matriz inicial de cenários

Esta matriz transforma o escopo de `voigt_hr_recruitment` em checks Playwright e casos de validação
operacional. Os testes marcados como automatizados estão em `tests/`; os cenários de processo são
especificações iniciais para automatizar em incrementos, depois da configuração de estágios e
validação de negócio. Nenhum resultado operacional é presumido.

## Checks automatizados incluídos

| ID | Área | Cenário | Resultado esperado | Estado |
|---|---|---|---|---|
| PW-VOIGT-001 | Acesso | Entrar com conta local e abrir a interface web | URL `/web`, interface em pt-BR, sem erro de servidor | Automatizado |
| PW-VOIGT-002 | Acesso | Exibir o aplicativo Recrutamento | Entrada visível para o usuário administrador local | Automatizado |
| PW-VOIGT-003 | Navegação | Abrir Processo Voigt | Menus de RQ 077, RQ 006 e aptidão aparecem | Automatizado |
| PW-VOIGT-004 | Navegação | Abrir solicitações de admissão | Lista e ação Novo ficam disponíveis | Automatizado |
| PW-VOIGT-005 | Multempresa | Abrir Todas as candidaturas | Lista permanece no Recrutamento sem erro de acesso | Automatizado |
| PW-VOIGT-006 | Integração | Abrir Integração RQ 006 | Lista de integrações fica disponível | Automatizado |
| PW-VOIGT-007 | Desligamento | Abrir Desligamentos RQ 078 | Lista de solicitações fica disponível | Automatizado |

Comandos: `npm run test:smoke` executa 001–002; `npm run test:recruitment` executa 003–007.

O PW-VOIGT-005 cobre o carregamento e a permanência na lista. A reprodução completa do caso Qure
`recruitment-all-applicants-multicompany` também requer uma candidatura legada vinculada a vaga de
outra empresa e uma única empresa ativa. A base descartável desta suíte é instalada sem dados de
treinamento, portanto esse dado não é presumido nem criado por este teste.

## Casos de negócio propostos

| ID | Fluxo | Preparação e ação | Verificações | Natureza |
|---|---|---|---|---|
| PW-VOIGT-101 | RQ 077 válida | Criar uma requisição sintética para vaga ativa do mesmo departamento/empresa e enviar | Estado “Aguardando aprovação do setor”; campos de auditoria ainda vazios | UI/API futura |
| PW-VOIGT-102 | Validação da RQ | Tentar envio sem vaga selecionada | Envio bloqueado; RQ permanece rascunho; mensagem orienta selecionar cargo | UI/API futura |
| PW-VOIGT-103 | Campo obrigatório de substituição | Selecionar motivo Substituição sem informar substituído; salvar | Validação impede quantidade menor que 1 e substituição vazia | UI/API futura |
| PW-VOIGT-104 | Aprovações RQ 077 | Aprovar setor e depois diretoria usando usuários permitidos | Estados sequenciais e auditoria de usuário/data; aprovação direta por escrita de campo bloqueada | UI futura |
| PW-VOIGT-105 | Escopo da vaga | Associar vaga de outra empresa/departamento ou já ligada a outra RQ | Opção não disponível/associação rejeitada; vaga original preservada | UI futura |
| PW-VOIGT-106 | Gate de matriz | Avançar sem decisão de aderência | Mudança de etapa bloqueada | UI futura |
| PW-VOIGT-107 | Exceção da matriz | Selecionar exceção sem justificativa e repetir com justificativa | Primeiro avanço bloqueado; segundo permitido e justificado | UI futura |
| PW-VOIGT-108 | Avaliações | Concluir avaliação RH/técnica e verificar resumo na candidatura | Resumo aponta avaliação mais recente; os campos-resumo são somente leitura | UI futura |
| PW-VOIGT-109 | Checklist RQ 052 | Registrar recebimento e verificação de item; tentar excluir item verificado | Estados e auditoria gravados; exclusão bloqueada; dispensa exige justificativa | UI futura |
| PW-VOIGT-110 | Aptidão | Solicitar avaliação e registrar Apto com perfil autorizado | Recrutamento vê somente resultado agregado; nenhuma informação clínica é solicitada | UI futura |
| PW-VOIGT-111 | Gate admissional | Avançar com checklist incompleto ou aptidão diferente de Apto | Saída da conferência bloqueada; saída permitida após requisitos | UI futura |
| PW-VOIGT-112 | Aceite de proposta | Aceitar proposta com vaga/RQ aprovada | Um empregado e uma integração RQ 006 vinculados; candidato avança para a única etapa hired | UI futura |
| PW-VOIGT-113 | Recusa de proposta | Recusar com motivo e banco de talentos | Candidatura encerrada/arquivada e perfil no banco; nenhum empregado/RQ 006 criado | UI futura |
| PW-VOIGT-114 | Liberação PRÁTICO | Marcar treinamentos gerais e do perfil e aprovar | Auditoria de aprovação; perfil incompatível ou pré-requisito ausente bloqueia liberação | UI futura |
| PW-VOIGT-115 | RQ 006 | Tentar efetivar/acompanhar com habilidades e atitudes incompletas | Ação bloqueada até as 19 linhas estarem avaliadas | UI futura |
| PW-VOIGT-116 | RQ 078 | Aprovar desligamento pela diretoria e RH/DP com aprovadores distintos | Registro nativo de saída aplicado antes de integração ficar encerrada | UI futura |
| PW-VOIGT-117 | Acesso ocupacional | Usuário de Saúde Ocupacional consultar aptidão | Acesso ao modelo restrito permitido; leitura direta de candidaturas negada | Segurança/UI futura |
| PW-VOIGT-118 | Dados mínimos | Inspecionar telas/campos de admissão e avaliação | Nenhum filtro por idade, estado civil, raça, condição familiar ou aparência; nenhum diagnóstico clínico | Revisão automatizada/manual |

### Regras para automação dos casos de negócio

1. Criar cada registro sintético dentro do próprio teste com sufixo aleatório, sem depender de caso
   anterior ou de ordem de execução.
2. Preferir uma base local nova e um cenário por teste. Dados usados por um teste não devem servir
   de pré-condição para outro teste.
3. A limpeza precisa ser implementada e exercitada para cada modelo antes de paralelizar os casos.
   Para caminhos que criam empregado ou desligamento, recriar o banco descartável é mais seguro que
   simular reversão parcial.
4. Aguardar estado observável (badge, formulário/lista ou resposta) com locators e web assertions;
   evitar `waitForTimeout`, seletores XPath dependentes do DOM e índices sem contexto.
5. Usar massa de treinamento fictícia. Não preencher CPF, endereço, currículo ou anexar documento
   real. Não enviar e-mail ou notificação fora do Odoo local.
6. Antes de automatizar RQ 078 ou aptidão, verificar permissões e usuários de teste de cada papel e
   confirmar com RH/DP/Segurança o comportamento esperado.

## Limites conhecidos da cobertura inicial

- O addon depende de configuração de estágios do Odoo para aplicar alguns gates; o relatório diz
  expressamente que a instalação não cria nem renomeia estágios.
- Rubricas QAE, critérios de perfil e datas da RQ 006 precisam de confirmação da revisão vigente.
- O próprio relatório aponta divergência entre PO 017 e RQ 006 no prazo da primeira avaliação.
- O addon e o relatório local estão em edição; fixar uma revisão Git antes de usar resultados como
  evidência reproduzível.

## Referências

- [PR #1: fluxo Voigt ponta a ponta](https://github.com/Kezpo-Solutions-Br/voigt-erp-by-odoo/pull/1).
- [Playwright: isolamento de testes](https://playwright.dev/docs/browser-contexts)
- [Playwright: locators](https://playwright.dev/docs/locators)
- [Playwright: boas práticas](https://playwright.dev/docs/best-practices)
- [Playwright: retries](https://playwright.dev/docs/test-retries)
- [Playwright: traces](https://playwright.dev/docs/trace-viewer)
- [Playwright: Docker](https://playwright.dev/docs/docker)
- [Odoo 20: fluxo de recrutamento](https://www.odoo.com/documentation/20.0/pt_BR/applications/hr/recruitment/recruitment_flow.html)
