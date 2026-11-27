# PokéTrade

## Como rodar o projeto

## Pré-requisitos
- Node.js
- MySQL rodando local

---

### 1. Backend
Entre na pasta do backend, instale as dependências e crie o `.env`:
```bash
cd backend
npm install
cp .env.example .env
```

Preencha as credenciais do seu MySQL local no arquivo `backend/.env` e rode:
```bash
# criar o banco de dados (apenas na primeira vez)
npx sequelize-cli db:create

# rodar o proj
npm start
```

### 2. Frontend
Em outro terminal, entre na pasta do front, instale as dependências e crie o arquivo `.env`:
```bash
cd frontend
npm install
cp .env.example .env

# rodar o proj
npm run dev
```