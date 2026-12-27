# Minhas Finanças

Projeto independente em Next.js e TypeScript, com PWA e Docker. A tela inicial mostra o estado vazio do resumo mensal em reais. O cadastro e a persistência das movimentações ainda não foram implementados.

## Desenvolvimento

Com Node.js 24, execute `npm ci` e `npm run dev`. Abra [localhost:3000](http://localhost:3000).

- Personalize o aplicativo em `src/site.json` e o painel em `src/app/page.tsx`.
- Para atualizar os ícones, edite `public/icons/icon.svg` e rode `npm run icons`.
- Valide com `npm run lint` e `npm run build`.

## Login opcional

Sem variáveis, o site é público. Para ativar Google e e-mail, crie um projeto Supabase próprio. Copie `.env.example` para `.env`, preencha a URL e a chave pública `sb_publishable_...` e reinicie. Não use chaves administrativas. Configure os provedores, o Site URL e os redirecionamentos para a raiz da aplicação no Supabase.

O componente de login controla a interface. Para dados privados, valide o usuário no servidor e restrinja o acesso no banco com políticas por usuário. Não coloque dados privados em componentes públicos. Não há banco embarcado ou migração automática.

## Docker e publicação

- Na cópia, execute `docker compose up -d --build`. A imagem é construída com os arquivos desse projeto. Se a porta 3000 estiver ocupada, ajuste `WEB_PORT` em `.env`. Pare com `docker compose down`.
- Para gerar uma imagem própria, execute `docker build -t financas:local .`. Com `docker run`, passe as variáveis de execução `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` se usar login. O Compose já mapeia essas variáveis.
- Para hospedar na Vercel, importe o repositório da cópia como projeto Next.js próprio. Se usar login, cadastre as duas variáveis públicas de `.env.example` na Vercel.
- Publique em HTTPS. Abra o site no celular e use **Configurações** para instalar ou consultar as instruções. A PWA usa janela independente em navegadores compatíveis. Ela precisa de conexão para abrir.

