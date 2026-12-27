# Minhas Finanças

Projeto independente em Next.js e TypeScript, com PWA e Docker. Controle mensal de receitas, despesas, pendências e limites em reais.

## Uso

- Em **Novo lançamento**, escolha Receita e Salário ou cadastre uma despesa. Marque **Repetir todo mês** para criar lançamentos futuros pendentes. Um vencimento no dia 31 usa o último dia disponível nos meses curtos.
- O círculo na linha confirma ou desfaz um pagamento ou recebimento. Clique na descrição para editar. A edição de uma recorrência afeta apenas aquele mês. Para reajustar uma série, encerre-a a partir do mês desejado e crie outra.
- As setas mudam o mês. Clique no nome do mês para voltar ao atual. O saldo representa o resultado daquele mês, sem acumular saldos anteriores. A previsão e os limites incluem pendências. Os alertas aparecem no painel do mês selecionado.
- Use **Definir limites mensais** para configurar um orçamento por categoria válido para todos os meses.
- Em **Configurações**, baixe e restaure backups JSON. A restauração substitui os dados do perfil atual.

Com o Supabase configurado, entre com a mesma conta em cada dispositivo. Os dados ficam na nuvem e as gravações exigem conexão. Para trazer o histórico antigo, abra **Configurações → Importar histórico deste navegador** na mesma origem e perfil do navegador em que usava o app. O app pede confirmação e combina o perfil local sem login e o histórico local da conta atual. Ele preserva os IDs e limites já existentes na nuvem e mantém a cópia local. Reimportar pode trazer de volta itens excluídos. Em dispositivos compartilhados, confira a origem dos dados antes de confirmar.

## Desenvolvimento

Com Node.js 24, execute `npm ci` e `npm run dev`. Abra [localhost:3000](http://localhost:3000).

- Personalize o aplicativo em `src/site.json` e o painel em `src/app/page.tsx`.
- Para atualizar os ícones, edite `public/icons/icon.svg` e rode `npm run icons`.
- Valide com `npm test`, `npm run lint` e `npm run build`.

## Supabase

1. Em um projeto novo, execute uma vez o SQL de [finance_ledgers](supabase/migrations/20261227162805_finance_ledgers.sql) no SQL Editor ou aplique a migração pela CLI. A migração já foi aplicada no projeto Minhas financias.
2. Copie `.env.example` para `.env` e configure `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` com a URL e a chave pública `sb_publishable_...`. As variáveis de execução `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` têm precedência. Não use chaves administrativas. Reinicie o servidor.
3. Ative e-mail em Authentication. Em URL Configuration, defina a URL principal e autorize as raízes usadas pelos dispositivos, incluindo `http://localhost:3000/` para desenvolvimento e a origem HTTPS da publicação. Abra o link de acesso no dispositivo em que deseja entrar. Para Google, configure também o provedor e defina `SUPABASE_GOOGLE_ENABLED=true`.

Cada linha contém os lançamentos, exceções mensais e limites de um usuário. As políticas RLS comparam o proprietário com `auth.uid()`. Cada gravação exige a revisão lida e o banco incrementa essa revisão. Se outra sessão salvar primeiro, reabra a edição com os dados atualizados. O Realtime dispara novas leituras. O app também consulta ao recuperar foco ou conexão e a cada minuto com a página visível. A restauração de backup substitui o histórico da conta em todos os aparelhos.

Sem as variáveis do Supabase, o app funciona em modo local, com dados no navegador e sem login ou sincronização. Não use esse modo em aparelhos compartilhados.

Para testar as políticas, use uma instância local descartável com a migração aplicada, cadastro por e-mail sem confirmação e as variáveis `API_URL=http://127.0.0.1:54321` e `PUBLISHABLE_KEY` do Supabase local. Execute `node scripts/supabase-check.mjs`. O teste cria duas contas fictícias.

## Docker e publicação

- Na cópia, execute `docker compose up -d --build`. A imagem é construída com os arquivos desse projeto. Se a porta 3000 estiver ocupada, ajuste `WEB_PORT` em `.env`. Pare com `docker compose down`.
- Para gerar uma imagem própria, execute `docker build -t financas:local .`. Com `docker run`, passe as variáveis de execução `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` se usar login. O Compose já mapeia essas variáveis.
- Para hospedar na Vercel, importe o repositório da cópia como projeto Next.js próprio. Se usar login, cadastre as duas variáveis públicas de `.env.example` na Vercel.
- Publique em HTTPS. Abra o site no celular e use **Configurações** para instalar ou consultar as instruções. A PWA usa janela independente em navegadores compatíveis. Ela precisa de conexão para abrir.



