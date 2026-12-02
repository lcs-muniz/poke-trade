const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const usuarioRoutes = require('./usuarioRoutes');
const cartaRoutes = require('./cartaRoutes');
const propostaRoutes = require('./propostaRoutes');

router.use('/auth', authRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/cartas', cartaRoutes);
router.use('/propostas', propostaRoutes);

module.exports = router;