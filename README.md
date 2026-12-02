# PokéTrade

Plataforma web para anúncio, troca e venda de cartas Pokémon físicas entre usuários, com busca automática de catálogo oficial utilizando api gerada pela PokeWallet, galeria de fotos/vídeos reais e sistema de propostas.

---

## Tecnologias Utilizadas

- **Front-end:** React, Vite, React Router DOM, Axios, `@react-oauth/google`
- **Back-end:** Node.js, Express, Sequelize ORM, MySQL, JWT (`jsonwebtoken`), Argon2id + Pepper, Multer
- **Integrações & Cloud:**
  - **Google Identity Services (OAuth 2.0 / OpenID Connect):** autenticação social via `google-auth-library`
  - **PokéWallet API:** consulta de cartas oficiais, coleções, imagens e preços de referência
  - **AWS S3 (`@aws-sdk/client-s3`):** armazenamento em nuvem de fotos e vídeos reais das cartas anunciadas
  - **Swagger (`swagger-jsdoc` + `swagger-ui-express`):** documentação interativa OpenAPI 3.0

---

## Como Rodar a Aplicação

### Pré-requisitos

- Node.js (v18+) e MySQL em execução
- Credenciais configuradas nos arquivos `.env` (`GOOGLE_CLIENT_ID`, `POKEWALLET_API_KEY` e chaves do bucket `AWS_S3_*`)

### 1. Back-end

```bash
cd backend
npm install
cp .env.example .env
# Preencha as variáveis de ambiente no arquivo backend/.env

# Cria o banco de dados no MySQL e Migrations:
npx sequelize-cli db:create
npx sequelize-cli db:migrate

# Inicia o servidor
npm start
```

### 2. Front-end

```bash
cd frontend
npm install
cp .env.example .env
# Preencha VITE_API_URL e VITE_GOOGLE_CLIENT_ID no arquivo frontend/.env

# Inicia a aplicação React
npm run dev
```

---

## Documentação da API (Swagger)

Com o back-end em execução, a documentação interativa fica disponível em:

- **URL:** `http://localhost:3000/docs`

### Como funciona

- **Geração automática:** Os endpoints são documentados via anotações JSDoc (`@openapi`) diretamente nos arquivos de rota (`authRoutes.js`, `usuarioRoutes.js`, `cartaRoutes.js` e `propostaRoutes.js`).
- **Testes autenticados (`bearerAuth`):** Rotas protegidas exigem um token JWT. Para testá-las pelo Swagger:
  1. Execute `POST /auth/login` ou `POST /auth/google` e copie o valor do campo `token` retornado.
  2. Clique no botão **Authorize** no topo da página `/docs`, cole o token e confirme.
  3. A partir desse momento, todas as requisições protegidas (como criar anúncios com upload `multipart/form-data`, listar minhas cartas ou gerenciar propostas) enviam automaticamente o cabeçalho `Authorization: Bearer <token>`.

---

## Telas da Aplicação

### Vitrine de Anúncios

Listagem pública das cartas disponíveis para troca ou venda, com filtros por nome, estado de conservação, cidade/UF e tipo de negociação.
![Vitrine](docs/prints/vitrine.jpg)

### Buscar Cartas e Anunciar

Integração com a API externa para autopreenchimento dos dados oficiais da carta e anexo de até 4 fotos e 1 vídeo real enviados para a AWS S3.
![Buscar Cartas](docs/prints/anunciar-carta.jpg)

### Detalhes da Carta e Galeria em Tela Cheia (Foto e Vídeo)

Visualização completa do anúncio com carrossel de mídias, reprodução de vídeo hospedado no S3 e modo _lightbox_ em tela cheia.
![Detalhes da Carta](docs/prints/detalhes-carta.jpg)
![Detalhes em Tela Cheia](docs/prints/detalhes-fullscreen.jpg)

### Propostas de Troca e Venda

Gerenciamento de propostas enviadas e recebidas, permitindo aceitar, recusar ou cancelar negociações.
![Propostas](docs/prints/propostas.jpg)

### Perfil do Usuário

Edição de dados cadastrais, localização (cidade/UF) e informações de contato para negociação.
![Perfil](docs/prints/perfil.jpg)

---

## Estrutura e Fluxo do Projeto

### Estrutura de Pastas

```text
poke-trade/
├── backend/
│   └── src/
│       ├── config/         # Configuração do Sequelize e especificação do Swagger
│       ├── controllers/    # Recebimento das requisições HTTP e delegação aos services
│       ├── instances/      # Conexão com o banco MySQL
│       ├── middlewares/    # Autenticação JWT, upload Multer e tratamento global de erros
│       ├── models/         # Modelos Sequelize (Usuario, Carta, Proposta)
│       ├── routes/         # Definição das rotas e anotações @openapi
│       ├── services/       # Regras de negócio, integração Google OAuth, PokéWallet e AWS S3
│       ├── utils/          # Hash de senha (Argon2 + Pepper) e classe AppError
│       └── server.js       # Ponto de entrada da API Express
└── frontend/
    └── src/
        ├── components/     # Layout, galeria de mídias, cards e modais
        ├── contexts/       # Contexto global de autenticação (AuthContext)
        ├── pages/          # Telas (Vitrine, Coleção, Propostas, Perfil, Login)
        ├── routes/         # Roteamento público e protegido (ProtectedRoute)
        ├── services/       # Clientes Axios para comunicação com a API
        └── utils/          # Constantes e tratamento padronizado de erros
```

### Fluxo Principal

1. **Autenticação:** O usuário pode entrar com e-mail/senha (validados com Argon2id + Pepper) ou via **Login com Google**. Em ambos os casos, o back-end valida as credenciais e emite um **JWT próprio** da aplicação.
2. **Cadastro de Anúncio:** Ao digitar o nome da carta, o back-end consulta a **PokéWallet API** e retorna os dados oficiais. Ao publicar, o `Multer` processa os arquivos enviados e o `s3Service` faz o upload das fotos/vídeos para o bucket **AWS S3**, salvando as URLs públicas no MySQL.
3. **Negociação:** Na vitrine, outros usuários abrem os detalhes da carta, inspecionam as fotos e o vídeo real na galeria em tela cheia e enviam propostas de troca ou compra.

---

## Contexto Acadêmico

Este projeto foi desenvolvido para a entrega da atividade da disciplina de **Desenvolvimento Web 3**, com o objetivo de aplicar na prática os conceitos aprendidos em sala por meio do desenvolvimento de um sistema web (**front-end e back-end**).

**Requisitos:**

- **Login com Google** (OAuth 2.0 / OpenID Connect)
- **Consumo de dados vindos de outra API** (PokéWallet / Pokémon TCG)
- **Documentação da API via Swagger** (OpenAPI 3.0)
- **Bônus:** Sistema de upload e armazenamento de fotos vinculado à **AWS (Amazon S3)**
