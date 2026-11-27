const express = require('express');
const router = express.Router();
const cartaController = require('../controllers/cartaController');
const { autenticar } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * /cartas:
 *   get:
 *     summary: Lista todas as cartas disponíveis para troca
 *     tags: [Cartas]
 *     parameters:
 *       - in: query
 *         name: nome
 *         schema: { type: string }
 *         description: Filtrar por nome do Pokémon
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [Nova, Quase Nova, Jogada, Danificada]
 *         description: Filtrar por estado de conservação
 *     responses:
 *       200:
 *         description: Lista de cartas retornada com sucesso
 */
router.get('/', cartaController.buscarCartas);

/**
 * @openapi
 * /cartas/minhas:
 *   get:
 *     summary: Lista as cartas cadastradas pelo usuário autenticado
 *     tags: [Cartas]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Lista de cartas do usuário
 *       401:
 *         description: Token não enviado ou inválido
 */
router.get('/minhas', autenticar, cartaController.buscarMinhasCartas);

/**
 * @openapi
 * /cartas/{id}:
 *   get:
 *     summary: Busca uma carta pelo ID
 *     tags: [Cartas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Carta encontrada
 *       404:
 *         description: Carta não encontrada
 */
router.get('/:id', cartaController.buscarCartaPorId);

/**
 * @openapi
 * /cartas:
 *   post:
 *     summary: Cadastra uma nova carta para troca
 *     tags: [Cartas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [usuario_id, api_carta_id, nome_carta, imagem_oficial_url, carta_desejada]
 *             properties:
 *               usuario_id: { type: integer, example: 1 }
 *               api_carta_id: { type: string, example: "base1-4" }
 *               nome_carta: { type: string, example: "Charizard" }
 *               colecao: { type: string, example: "Base Set" }
 *               imagem_oficial_url: { type: string, example: "https://images.pokemontcg.io/base1/4.png" }
 *               estado: { type: string, example: "Quase Nova" }
 *               carta_desejada: { type: string, example: "Blastoise ou Venusaur" }
 *     responses:
 *       201:
 *         description: Carta cadastrada com sucesso
 *       400:
 *         description: Dados obrigatórios ausentes ou inválidos
 */
router.post('/', cartaController.criarCarta);

/**
 * @openapi
 * /cartas/{id}/trocada:
 *   patch:
 *     summary: Marca uma carta como trocada (remove da vitrine)
 *     tags: [Cartas]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Status da carta atualizado para trocada
 *       401:
 *         description: Token não enviado ou inválido
 *       404:
 *         description: Carta não encontrada
 */
router.patch('/:id/trocada', autenticar, cartaController.marcarComoTrocada);

/**
 * @openapi
 * /cartas/{id}:
 *   delete:
 *     summary: Remove um anúncio de carta
 *     tags: [Cartas]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Carta removida com sucesso
 *       401:
 *         description: Token não enviado ou inválido
 *       404:
 *         description: Carta não encontrada
 */
router.delete('/:id', autenticar, cartaController.removerCarta);

module.exports = router;