# MangeFlix — Frontend (Vue.js)

Interface web responsiva da plataforma **MangeFlix**, feita em Vue 3 + Vite.
Consome a API REST do backend Django para cadastro, login, catálogo de filmes e favoritos.

> Backend (Django REST Framework): https://github.com/AKil22-alt/mangeflix-backend

## Tecnologias

- Vue 3 (Composition API) + Vite
- Vue Router (navegação e proteção de rotas)
- Axios (requisições HTTP com token JWT)
- Playwright (testes end-to-end)

## Estrutura

```
src/
├── main.js
├── App.vue
├── router/index.js          # Rotas e proteção das telas que exigem login
├── services/
│   ├── api.js               # Axios: URL da API, token JWT e funções de cada endpoint
│   └── auth.js              # Estado do usuário logado (token no localStorage)
├── components/
│   ├── Navbar.vue           # Menu: Catálogo, Meus favoritos e Sair
│   ├── FilmeCard.vue        # Cartão do filme com botão de favoritar
│   └── AlertaMensagem.vue   # Mensagens de sucesso e erro
├── views/
│   ├── LoginView.vue
│   ├── CadastroView.vue
│   ├── FilmesView.vue       # Catálogo com busca e filtro por gênero
│   └── FavoritosView.vue
└── assets/main.css          # Cores, fontes e componentes padronizados
tests/e2e/                   # Testes end-to-end (Playwright)
```

## Como executar

Pré-requisitos: Node.js 20+ e o [backend](https://github.com/AKil22-alt/mangeflix-backend) rodando em `http://127.0.0.1:8000`.

```bash
git clone https://github.com/AKil22-alt/mangeflix-frontend.git
cd mangeflix-frontend
npm install

# Windows: copy .env.example .env
cp .env.example .env

npm run dev
```

Acesse `http://localhost:5173`.

A variável `VITE_API_URL` no `.env` define o endereço da API (padrão `http://127.0.0.1:8000/api`).

## Funcionalidades

- **Login** com usuário ou e-mail, validação dos campos e mensagem para credenciais inválidas.
- **Cadastro** com nome de usuário, e-mail, senha e confirmação, com validação e mensagens de sucesso/erro.
- **Catálogo** em cartões (título, sinopse, gênero, ano e pôster), busca e filtro por gênero.
- **Favoritos**: adicionar/remover pelo catálogo, tela "Meus favoritos" e mensagem quando a lista está vazia.
- Filmes favoritados têm borda vermelha e selo "♥ Favorito".
- **Navegação** com menu (vira menu hambúrguer no celular) e **logout** que volta para o login.
- Rotas internas protegidas: sem login o usuário é levado para a tela de login. Se o token expirar, a sessão é encerrada.

## Testes end-to-end

```bash
npx playwright install chromium   # apenas na primeira vez
npm run test:e2e
```

Os testes sobem o frontend, abrem o navegador (desktop e celular) e simulam a API, cobrindo:
proteção de rotas, validação do login, credenciais inválidas, cadastro, fluxo completo de
favoritar/remover/logout e busca.

## CI e branches

- O GitHub Actions (`.github/workflows/ci.yml`) faz o build e roda os testes e2e a cada push/PR em `master` e `dev`.
- `master`: versão de produção (estável).
- `dev`: desenvolvimento. Novas funcionalidades entram em `dev` e depois são mescladas em `master`.
