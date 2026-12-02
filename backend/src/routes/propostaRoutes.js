const express = require('express');
const router = express.Router();
const propostaController = require('../controllers/propostaController');
const { autenticar } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * components:
 *   schemas:
 *     CriarPropostaInput:
 *       type: object
 *       required: [carta_alvo_id]
 *       properties:
 *         carta_alvo_id:
 *           type: integer
 *           example: 1
 *         carta_ofertada_id:
 *           type: integer
 *           example: 4
 *         valor_ofertado:
 *           type: number
 *           example: 150.00
 *         mensagem:
 *           type: string
 *           example: "Tenho interesse na carta, aceita essa troca?"
 */

/**
 * @openapi
 * /propostas:
 *   post:
 *     summary: Envia uma proposta de troca ou compra para um anúncio
 *     tags: [Propostas]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CriarPropostaInput'
 *     responses:
 *       201:
 *         description: Proposta criada com sucesso
 *       400:
 *         description: Dados inválidos ou proposta não permitida
 *       401:
 *         description: Token não enviado ou inválido
 */
router.post('/', autenticar, propostaController.criarProposta);

/**
 * @openapi
 * /propostas/recebidas:
 *   get:
 *     summary: Lista as propostas recebidas nos anúncios do usuário autenticado
 *     tags: [Propostas]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Lista de propostas recebidas
 */
router.get('/recebidas', autenticar, propostaController.listarRecebidas);

/**
 * @openapi
 * /propostas/enviadas:
 *   get:
 *     summary: Lista as propostas enviadas pelo usuário autenticado
 *     tags: [Propostas]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Lista de propostas enviadas
 */
router.get('/enviadas', autenticar, propostaController.listarEnviadas);

/**
 * @openapi
 * /propostas/{id}/responder:
 *   patch:
 *     summary: Aceita ou recusa uma proposta recebida (ao aceitar, marca a carta como trocada)
 *     tags: [Propostas]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: ['aceita', 'recusada']
 *     responses:
 *       200:
 *         description: Proposta atualizada com sucesso
 */
router.patch('/:id/responder', autenticar, propostaController.responderProposta);

/**
 * @openapi
 * /propostas/{id}/cancelar:
 *   patch:
 *     summary: Cancela uma proposta pendente enviada pelo próprio usuário
 *     tags: [Propostas]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Proposta cancelada com sucesso
 */
router.patch('/:id/cancelar', autenticar, propostaController.cancelarProposta);

module.exports = router;