require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const { sequelize, conectarBanco } = require('./instances/mysql');
const routes = require('./routes/routes');
const { errorHandler } = require('./middlewares/errorHandler');

require('./models/Usuario');
require('./models/Carta');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(routes);

app.use((req, res) => {
  res.status(404).json({
    erro: 'Rota não encontrada.',
    metodo: req.method,
    caminho: req.originalUrl
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

conectarBanco().then(async () => {
  // await sequelize.sync({ alter: true });
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    console.log(`Documentação Swagger em http://localhost:${PORT}/docs`);
  });
});