const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const { autenticar } = require('../middlewares/authMiddleware');

/**
 * @openapi
 * components:
 *   schemas:
 *     EstadoUF:
 *       type: string
 *       enum: ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO']
 *     CriarUsuarioInput:
 *       type: object
 *       required: [nome, email]
 *       properties:
 *         nome:
 *           type: string
 *           example: "Vinicius Genio"
 *         email:
 *           type: string
 *           example: "vini@genio.com"
 *         senha:
 *           type: string
 *           example: "senha123"
 *         cidade:
 *           type: string
 *           example: "Paranaguá"
 *         estado_uf:
 *           $ref: '#/components/schemas/EstadoUF'
 *         contato:
 *           type: string
 *           example: "41999999999"
 *         google_id:
 *           type: string
 *           example: "10987654321"
 *     AtualizarUsuarioInput:
 *       type: object
 *       properties:
 *         contato:
 *           type: string
 *           example: "41999998888"
 *         cidade:
 *           type: string
 *           example: "Curitiba"
 *         estado_uf:
 *           $ref: '#/components/schemas/EstadoUF'
 */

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
 *         application/x-www-form-urlencoded:
 *           schema:
 *             $ref: '#/components/schemas/CriarUsuarioInput'
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CriarUsuarioInput'
 *     responses:
 *       201:
 *         description: Usuário cadastrado com sucesso
 *       400:
 *         description: Dados inválidos ou e-mail já cadastrado
 */
router.post('/', usuarioController.criarUsuario);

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
 *     summary: Atualiza os dados de perfil do próprio usuário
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
 *         application/x-www-form-urlencoded:
 *           schema:
 *             $ref: '#/components/schemas/AtualizarUsuarioInput'
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AtualizarUsuarioInput'
 *     responses:
 *       200:
 *         description: Usuário atualizado com sucesso
 *       400:
 *         description: UF inválida
 *       401:
 *         description: Token não enviado ou inválido
 *       403:
 *         description: Você só pode editar o seu próprio perfil
 *       404:
 *         description: Usuário não encontrado
 */
router.patch('/:id', autenticar, usuarioController.atualizarUsuario);

/**
 * @openapi
 * /usuarios/{id}:
 *   delete:
 *     summary: Remove a própria conta de usuário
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
 *       403:
 *         description: Você só pode remover a sua própria conta
 *       404:
 *         description: Usuário não encontrado
 */
router.delete('/:id', autenticar, usuarioController.removerUsuario);

module.exports = router;