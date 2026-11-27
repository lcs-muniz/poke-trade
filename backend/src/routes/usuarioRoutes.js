const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const { autenticar } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * /usuarios:
 *   get:
 *     summary: Lista todos os usuários cadastrados
 *     tags: [Usuários]
 *     responses:
 *       200:
 *         description: Lista de usuários retornada com sucesso
 */
router.get('/', usuarioController.buscarUsuarios);

/**
 * @openapi
 * /usuarios:
 *   post:
 *     summary: Cadastra um novo usuário
 *     tags: [Usuários]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, email]
 *             properties:
 *               nome: { type: string, example: "Vinicius Genio" }
 *               email: { type: string, example: "veni@genio.com" }
 *               contato: { type: string, example: "41999999999" }
 *               google_id: { type: string, example: "10987654321" }
 *     responses:
 *       201:
 *         description: Usuário cadastrado com sucesso
 *       400:
 *         description: Dados inválidos ou e-mail já cadastrado
 */
router.post('/', usuarioController.criarUsuario);

/**
 * @openapi
 * /usuarios/contato:
 *   patch:
 *     summary: Atualiza o WhatsApp ou Instagram de contato do usuário
 *     tags: [Usuários]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [usuario_id, contato]
 *             properties:
 *               usuario_id: { type: integer, example: 1 }
 *               contato: { type: string, example: "41988887777" }
 *     responses:
 *       200:
 *         description: Contato atualizado com sucesso
 *       404:
 *         description: Usuário não encontrado
 */
router.patch('/contato', usuarioController.atualizarContato);

/**
 * @openapi
 * /usuarios/{id}:
 *   get:
 *     summary: Busca um usuário pelo ID
 *     tags: [Usuários]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Usuário encontrado
 *       404:
 *         description: Usuário não encontrado
 */
router.get('/:id', usuarioController.buscarUsuarioPorId);

/**
 * @openapi
 * /usuarios/{id}:
 *   patch:
 *     summary: Atualiza os dados de um usuário
 *     tags: [Usuários]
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
 *             properties:
 *               nome: { type: string, example: "Genio Atualizado" }
 *               contato: { type: string, example: "41999998888" }
 *     responses:
 *       200:
 *         description: Usuário atualizado com sucesso
 *       401:
 *         description: Token não enviado ou inválido
 *       404:
 *         description: Usuário não encontrado
 */
router.patch('/:id', autenticar, usuarioController.atualizarUsuario);

/**
 * @openapi
 * /usuarios/{id}:
 *   delete:
 *     summary: Remove um usuário pelo ID
 *     tags: [Usuários]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Usuário removido com sucesso
 *       401:
 *         description: Token não enviado ou inválido
 *       404:
 *         description: Usuário não encontrado
 */
router.delete('/:id', autenticar, usuarioController.removerUsuario);

module.exports = router;