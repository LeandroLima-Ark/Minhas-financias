# Minhas Finanças

Projeto independente em Next.js e TypeScript, com PWA e Docker. Controle mensal de receitas, despesas, pendências e limites em reais.

## Navegação

- **Início** mostra o saldo, a previsão e todas as receitas e despesas do mês selecionado, da data mais recente para a mais antiga.
- **Extrato** agrupa os lançamentos por dia e combina busca, tipo, situação e categoria.
- **Agenda** organiza pendências por vencimento e separa lançamentos fixos e parcelas.
- **Orçamento** mostra a distribuição de despesas e permite ajustar limites mensais.
- **Ajustes** reúne conta, instalação, importação e backup.

## Uso

- Em **Novo lançamento**, escolha Receita e Salário ou cadastre uma despesa. Marque **Mensal** para criar lançamentos futuros pendentes. Um vencimento no dia 31 usa o último dia disponível nos meses curtos.
- Para dividir uma compra, escolha **Despesa → Parcelada**, informe o total e a quantidade de parcelas. **Já pagas** é opcional e começa em zero. A sugestão de primeiro vencimento coloca a próxima parcela em aberto no mês selecionado. Confira a data antes de salvar. Cada parcela fica no mês de vencimento, com confirmação individual. Os centavos restantes vão para as primeiras parcelas. A série termina na última parcela e qualquer pendência continua no mês original.
- No **Extrato**, use **Paguei** ou **Recebi** para confirmar e **Desfazer** para reabrir. Clique na descrição para editar. As listas do Início e da Agenda são apenas para consulta. A edição de uma recorrência afeta apenas aquele mês. Para reajustar uma série, encerre-a a partir do mês desejado e crie outra.
- As setas mudam o mês. Clique no nome do mês para escolher outro período ou voltar ao atual. O saldo representa o resultado daquele mês, sem acumular saldos anteriores. A previsão e os limites incluem pendências. Os alertas aparecem no painel do mês selecionado.
- Em **Ajustes**, baixe e restaure backups JSON. A restauração substitui os dados do perfil atual.

Com o Supabase configurado, entre com a mesma conta em cada dispositivo. Os dados ficam na nuvem e as gravações exigem conexão. Para trazer o histórico antigo, abra **Ajustes → Importar histórico deste navegador** na mesma origem e perfil do navegador em que usava o app. O app pede confirmação e combina o perfil local sem login e o histórico local da conta atual. Ele preserva os IDs e limites já existentes na nuvem e mantém a cópia local. Reimportar pode trazer de volta itens excluídos. Em dispositivos compartilhados, confira a origem dos dados antes de confirmar.

## Orçamento

- A renda prevista soma os lançamentos de salário e outras receitas, inclusive os pendentes. Para projetar salários futuros, cadastre a receita como mensal.
- O dinheiro livre previsto desconta da renda todas as despesas do mês e a meta de economia. A segunda estimativa usa apenas a renda recebida e mantém esses descontos. Os limites por categoria são referências e não entram como despesas.
- Mensalidades e parcelas são fixas por padrão. Despesas avulsas são variáveis. Ajuste o tipo no cadastro ou edite a ocorrência pelo Extrato. Parcelas já estão incluídas no total.
- **Definir meta** reserva um valor na previsão do mês. O indicador compara a sobra prevista com a meta e não representa uma transferência ou depósito.
- **Definir limites** vale só para o mês selecionado. Os antigos limites gerais continuam como padrão para meses ainda não personalizados. Copie o mês anterior para preencher o formulário e salve para aplicar. Deixar um campo em branco remove o limite daquela categoria naquele mês.
- A página sinaliza categorias a partir de 80% do limite, quando atingem 100% e quando o ultrapassam. Os avisos aparecem no próprio orçamento.
- A projeção mostra os seis meses seguintes sem acumular saldos. Considera apenas lançamentos e metas cadastrados, incluindo exceções, recorrências e parcelas até seu término. Selecione uma linha para abrir o mês.

## Desenvolvimento

Com Node.js 24, execute `npm ci` e `npm run dev`. Abra [localhost:3000](http://localhost:3000).

- Personalize o aplicativo em `src/site.json` e o painel em `src/app/page.tsx`.
- Para atualizar os ícones, edite `public/icons/icon.svg` e rode `npm run icons`.
- Valide com `npm test`, `npm run lint` e `npm run build`.

## Supabase

1. Em um projeto novo, execute uma vez o SQL de [finance_ledgers](supabase/migrations/20261227162805_finance_ledgers.sql) no SQL Editor ou aplique a migração pela CLI. A migração já foi aplicada no projeto Minhas financias.
2. Copie `.env.example` para `.env` e configure `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` com a URL e a chave pública `sb_publishable_...`. As variáveis de execução `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` têm precedência. Não use chaves administrativas. Reinicie o servidor.
3. Ative e-mail em Authentication. Em URL Configuration, defina a URL principal e autorize as raízes usadas pelos dispositivos, incluindo `http://localhost:3000/` para desenvolvimento e a origem HTTPS da publicação. Abra o link de acesso no dispositivo em que deseja entrar. Para Google, siga os passos abaixo.

Cada linha contém os lançamentos, exceções mensais, metas e limites de um usuário. As políticas RLS comparam o proprietário com `auth.uid()`. Cada gravação exige a revisão lida e o banco incrementa essa revisão. Se outra sessão salvar primeiro, reabra a edição com os dados atualizados. O Realtime dispara novas leituras. O app também consulta ao recuperar foco ou conexão e a cada minuto com a página visível. A restauração de backup substitui o histórico da conta em todos os aparelhos.

Sem as variáveis do Supabase, o app funciona em modo local, com dados no navegador e sem login ou sincronização. Não use esse modo em aparelhos compartilhados.

Para testar as políticas, use uma instância local descartável com a migração aplicada, cadastro por e-mail sem confirmação e as variáveis `API_URL=http://127.0.0.1:54321` e `PUBLISHABLE_KEY` do Supabase local. Execute `node scripts/supabase-check.mjs`. O teste cria duas contas fictícias.

## Login com Google

1. No [Google Auth Platform](https://console.cloud.google.com/auth/clients), configure a marca e o público do app. Crie um cliente OAuth do tipo Aplicativo da Web. Em teste, inclua as contas autorizadas.
2. Em URIs de redirecionamento autorizados, use a URL de callback exibida no provedor Google do Supabase. Para Minhas financias, use `https://rxmrajxrxmycjohekajk.supabase.co/auth/v1/callback`.
3. Em Supabase → Authentication → Sign In / Providers → Google, habilite o provedor, preencha Client ID e Client Secret e salve. Mantenha o segredo apenas no painel do Supabase.
4. Recarregue a tela de entrada. O aplicativo consulta os provedores habilitados e exibe **Continuar com o Google** automaticamente. Use `SUPABASE_GOOGLE_ENABLED=false` para ocultar o botão. Após escolher uma conta, o usuário retorna à raiz da aplicação, que precisa estar na lista de URLs autorizadas do Supabase.

## Docker e publicação

- Na cópia, execute `docker compose up -d --build`. A imagem é construída com os arquivos desse projeto. Se a porta 3000 estiver ocupada, ajuste `WEB_PORT` em `.env`. Pare com `docker compose down`.
- Para gerar uma imagem própria, execute `docker build -t financas:local .`. Com `docker run`, passe as variáveis de execução `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` se usar login. O Compose já mapeia essas variáveis.
- Para hospedar na Vercel, importe o repositório da cópia como projeto Next.js próprio. Se usar login, cadastre as duas variáveis públicas de `.env.example` na Vercel.
- Publique em HTTPS. Abra o site no celular e use **Ajustes** para instalar ou consultar as instruções. A PWA usa janela independente em navegadores compatíveis. Ela precisa de conexão para abrir.
