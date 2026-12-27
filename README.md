# Minhas Finanças

Projeto independente em Next.js e TypeScript, com PWA e Docker. Controle mensal de receitas, despesas, pendências e limites em reais.

## Uso

- Em **Novo lançamento**, escolha Receita e Salário ou cadastre uma despesa. Marque **Repetir todo mês** para criar lançamentos futuros pendentes. Um vencimento no dia 31 usa o último dia disponível nos meses curtos.
- O círculo na linha confirma ou desfaz um pagamento ou recebimento. Clique na descrição para editar. A edição de uma recorrência afeta apenas aquele mês. Para reajustar uma série, encerre-a a partir do mês desejado e crie outra.
- As setas mudam o mês. Clique no nome do mês para voltar ao atual. O saldo representa o resultado daquele mês, sem acumular saldos anteriores. A previsão e os limites incluem pendências. Os alertas aparecem no painel do mês selecionado.
- Use **Definir limites mensais** para configurar um orçamento por categoria válido para todos os meses.
- Em **Configurações**, baixe e restaure backups JSON. A restauração substitui os dados do perfil atual.

Os dados ficam no localStorage do navegador, separados por origem e perfil, sem sincronização ou criptografia pelo app. Quem tiver acesso ao navegador pode ler os dados locais. O login opcional não transfere o histórico local para a conta. Faça backup antes de ativar o login, limpar o navegador ou trocar de dispositivo.

## Desenvolvimento

Com Node.js 24, execute `npm ci` e `npm run dev`. Abra [localhost:3000](http://localhost:3000).

- Personalize o aplicativo em `src/site.json` e o painel em `src/app/page.tsx`.
- Para atualizar os ícones, edite `public/icons/icon.svg` e rode `npm run icons`.
- Valide com `npm test`, `npm run lint` e `npm run build`.

## Login opcional

Sem variáveis, o site é público. Para ativar Google e e-mail, crie um projeto Supabase próprio. Copie `.env.example` para `.env`, preencha a URL e a chave pública `sb_publishable_...` e reinicie. Não use chaves administrativas. Configure os provedores, o Site URL e os redirecionamentos para a raiz da aplicação no Supabase.

O componente de login controla a interface. Para dados privados, valide o usuário no servidor e restrinja o acesso no banco com políticas por usuário. Não coloque dados privados em componentes públicos. Não há banco embarcado ou migração automática.

## Docker e publicação

- Na cópia, execute `docker compose up -d --build`. A imagem é construída com os arquivos desse projeto. Se a porta 3000 estiver ocupada, ajuste `WEB_PORT` em `.env`. Pare com `docker compose down`.
- Para gerar uma imagem própria, execute `docker build -t financas:local .`. Com `docker run`, passe as variáveis de execução `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` se usar login. O Compose já mapeia essas variáveis.
- Para hospedar na Vercel, importe o repositório da cópia como projeto Next.js próprio. Se usar login, cadastre as duas variáveis públicas de `.env.example` na Vercel.
- Publique em HTTPS. Abra o site no celular e use **Configurações** para instalar ou consultar as instruções. A PWA usa janela independente em navegadores compatíveis. Ela precisa de conexão para abrir.


