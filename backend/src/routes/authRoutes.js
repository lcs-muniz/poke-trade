const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Autentica um usuário com e-mail e senha
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, senha]
 *             properties:
 *               email: { type: string, example: "japa@genius.com" }
 *               senha: { type: string, example: "kawata123" }
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
 *       401:
 *         description: E-mail ou senha inválidos
 */
router.post('/login', authController.login);

/**
 * @openapi
 * /auth/google:
 *   post:
 *     summary: Autentica ou cria conta via Google (OpenID Connect)
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [credential]
 *             properties:
 *               credential: { type: string }
 *     responses:
 *       200:
 *         description: Login com Google realizado com sucesso
 *       400:
 *         description: Credential não enviado
 *       401:
 *         description: Falha na autenticação com o Google
 */
router.post('/google', authController.loginGoogle);

module.exports = router;