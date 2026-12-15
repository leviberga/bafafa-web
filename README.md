# Bafafá Web

[![CI](https://github.com/leviberga/bafafa-web/actions/workflows/ci.yml/badge.svg)](https://github.com/leviberga/bafafa-web/actions/workflows/ci.yml)

Front-end do [Bafafá](https://github.com/SEU-USUARIO/bafafa), uma rede social brasileira no estilo microblog. É uma aplicação de página única em **React + TypeScript**, que consome a API do backend (Spring Boot).

## Stack

| Camada | Tecnologia |
|---|---|
| Base | React 19, TypeScript, Vite |
| Roteamento | React Router |
| Dados do servidor | TanStack Query (feed com paginação infinita e atualizações otimistas) |
| Estilo | Tailwind CSS 4, com tokens de cor e fontes próprios |
| Fontes | Bricolage Grotesque (interface) e Literata (texto dos posts), servidas localmente via Fontsource |
| Testes | Vitest e Playwright |

## Como rodar

Requisitos: Node 22 ou superior e o backend rodando em `http://localhost:8080`, na versão que expõe os endpoints `/timeline/posts/...` (a página do post depende deles).

```bash
npm install
npm run dev
```

O app abre em `http://localhost:5173`. A porta é fixa (`strictPort`) porque o backend só aceita essa origem no CORS. Para apontar para outra API, copie `.env.example` para `.env.local` e ajuste `VITE_API_URL`.

Outros comandos: `npm run build` (checagem de tipos e build de produção), `npm run lint`, `npm test`.

### Testes ponta a ponta

Instale o navegador uma vez com `npx playwright install chromium` e execute `npm run test:e2e`. O Playwright inicia o Vite em `127.0.0.1:4173` e simula as respostas da API; o backend não é necessário. Em Linux, `npx playwright install --with-deps chromium` também instala as dependências do navegador.

## Decisões

**CI independente do backend.** A cada push e pull request, o GitHub Actions instala as dependências pelo lockfile, executa lint, testes de unidade e componentes, build e o fluxo ponta a ponta no Chromium. O teste de navegador simula a API para verificar a navegação, o login e a curtida sem depender de serviços externos. Em falhas, o relatório do Playwright fica disponível como artefato por sete dias.

**Sessão: access token em memória, refresh em cookie `HttpOnly`.** O access token (15 min) vive só numa variável do módulo `lib/api.ts`: não vai para `localStorage`, então um XSS não consegue levá-lo. O refresh token é um cookie `HttpOnly` que o JavaScript nem enxerga. Ao abrir o app, a sessão é restaurada pelo cookie; num `401`, o cliente renova e repete a requisição uma vez.

**Uma única renovação por vez.** O backend rotaciona o refresh a cada uso e trata a reapresentação de um token já usado como roubo, derrubando a sessão. Por isso todas as chamadas simultâneas de renovação compartilham a mesma requisição (isso cobre também o `StrictMode` do React em desenvolvimento, que monta os efeitos duas vezes). É a parte mais delicada do front e tem testes dedicados em `src/lib/api.test.ts`.

**Curtir e repostar são otimistas.** O número muda na hora no cache do feed e reverte se a API falhar. Não recarregamos o feed logo depois: no backend os contadores são eventualmente consistentes (cerca de meio segundo), e recarregar traria o valor antigo de volta.

**Um feed, vários lugares.** O home e o feed de um perfil usam a mesma lista (`FeedList`) e o mesmo cartão de post. Curtir e repostar atualizam o cache de todos os feeds carregados de uma vez, porque o mesmo post pode estar no home e no perfil. Seguir e deixar de seguir são otimistas e, como o grafo é consistente na hora no backend, recarregam os totais e o feed home em seguida.

**Página do post.** O post aberto e as respostas vêm dos endpoints hidratados da timeline (`/timeline/posts/{id}` e `/timeline/posts/{id}/replies`), não de `/posts/{id}`, que só devolve o `authorId`. O post em destaque fica num cache separado do dos feeds, e curtir ou repostar atualiza os dois. A página mostra o post a que ele responde (ou avisa que foi apagado), e cada resposta abre a própria página, o que permite navegar conversas em profundidade.

**Navegação pública.** Perfis, posts, busca e `/explorar` podem ser abertos sem conta e não esperam a restauração da sessão. Ações que exigem conta levam ao login e preservam a página de origem; após restaurar ou iniciar a sessão, os dados personalizados são recarregados.

**Descoberta.** Explorar usa o mesmo feed paginado dos perfis. A busca de pessoas espera 300 ms após a digitação e exige dois caracteres; sugestões aparecem apenas com sessão ativa. Busca e sugestões recebem `{ items }` da API e guardam a lista no cache. As listas de seguidores e de quem um perfil segue usam paginação por cursor. O estado de seguir é atualizado nos resultados e listas e reconciliado com a API.

**Mensagens de erro que dizem o que fazer.** `lib/errors.ts` traduz erros da API (limite de requisições com o `Retry-After`, sessão expirada, servidor fora do ar) em frases úteis para a pessoa.

## Identidade visual

A palavra "bafafá" quer dizer rebuliço, e a referência é o cartaz lambe-lambe de rua. As cores saem da tinta desses cartazes (ipê, cobalto, pitanga e mate) sobre um papel frio, e a marca só "grita" na tela de entrada. O feed, que é onde se lê, é uma coluna contínua, quieta e legível, com o texto dos posts numa fonte feita para leitura. O único movimento da interface é a entrada "carimbada" do cartaz, e ele respeita `prefers-reduced-motion`.

## Estrutura

```
src/
├── lib/            // cliente HTTP (api.ts), endpoints, tipos, erros e formatação
├── auth/           // contexto de sessão e rotas protegidas
├── components/     // layout, avatar, campos, ícones, marca
├── features/discovery/ // busca e sugestões de pessoas
├── features/feed/    // consultas, lista de posts, compositor e cartão de post
├── features/profile/ // cabeçalho do perfil, seguir e edição
├── features/thread/  // consultas da página do post e das respostas
└── pages/            // entrar, cadastro, início, perfil, post, não encontrado
```

## Roadmap

- [x] Entrar, criar conta, sair e restauração da sessão
- [x] Feed *home* com paginação infinita
- [x] Compositor de posts
- [x] Curtir e repostar
- [x] Página de perfil (`/perfil/:handle`): posts da pessoa, seguir e deixar de seguir, contagens e edição do próprio perfil
- [x] Página do post (`/post/:id`): post em destaque, contexto de "em resposta a", compositor de resposta e lista de respostas
- [x] Navegação pública em perfis, posts e Explorar
- [x] Feed Explorar, busca de pessoas, sugestões e listas de seguidores e seguindo
- [ ] Notificações de erro (toasts) para falhas em curtir e repostar
- [x] Testes de componentes e ponta a ponta
- [x] CI no GitHub Actions
- [ ] Deploy
