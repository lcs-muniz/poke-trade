const express = require('express');
const router = express.Router();
const cartaController = require('../controllers/cartaController');
const { autenticar } = require('../middlewares/authMiddleware');
const { uploadMidias } = require('../middlewares/uploadMiddleware');

/**
 * @openapi
 * components:
 *   schemas:
 *     EstadoCarta:
 *       type: string
 *       enum: ['Nova (M)', 'Quase Nova (NM)', 'Jogada (MP)', 'Muito Jogada (HP)', 'Danificada (DM)']
 *     TipoNegociacao:
 *       type: string
 *       enum: ['troca', 'venda', 'ambos']
 *     CriarCartaInput:
 *       type: object
 *       required: [nome_carta]
 *       properties:
 *         nome_carta:
 *           type: string
 *           example: "Charizard"
 *         estado:
 *           $ref: '#/components/schemas/EstadoCarta'
 *         tipo_negociacao:
 *           $ref: '#/components/schemas/TipoNegociacao'
 *         carta_desejada:
 *           type: string
 *           example: "Blastoise ou Venusaur"
 *         api_carta_id:
 *           type: string
 *           description: "Opcional — preenchido automaticamente pela PokéWallet se omitido"
 *         colecao:
 *           type: string
 *           description: "Opcional — preenchido automaticamente pela PokéWallet se omitido"
 *         imagem_oficial_url:
 *           type: string
 *           description: "Opcional — preenchida automaticamente pela PokéWallet se omitida"
 *         preco_referencia:
 *           type: number
 *           description: "Opcional — preenchido automaticamente pela PokéWallet se omitido"
 *         foto_real_url:
 *           type: string
 *           description: "Opcional — URL da foto real tirada pelo dono"
 *     AtualizarCartaInput:
 *       type: object
 *       properties:
 *         estado:
 *           $ref: '#/components/schemas/EstadoCarta'
 *         preco_referencia:
 *           type: number
 *           example: 140.00
 *         tipo_negociacao:
 *           $ref: '#/components/schemas/TipoNegociacao'
 *         carta_desejada:
 *           type: string
 *           example: "Mewtwo ou Lugia"
 *         foto_real_url:
 *           type: string
 *           example: "https://exemplo.com/minha-carta.jpg"
 */

/**
 * @openapi
 * /cartas/opcoes:
 *   get:
 *     summary: Retorna as listas válidas de estados de conservação e tipos de negociação
 *     tags: [Cartas]
 *     responses:
 *       200:
 *         description: Listas retornadas com sucesso
 */
router.get('/opcoes', cartaController.listarOpcoes);

/**
 * @openapi
 * /cartas:
 *   get:
 *     summary: Lista todas as cartas disponíveis na vitrine
 *     tags: [Cartas]
 *     parameters:
 *       - in: query
 *         name: nome
 *         schema: { type: string }
 *         description: Filtrar por nome do Pokémon
 *       - in: query
 *         name: estado
 *         schema:
 *           $ref: '#/components/schemas/EstadoCarta'
 *         description: Filtrar por estado de conservação
 *       - in: query
 *         name: tipo_negociacao
 *         schema:
 *           $ref: '#/components/schemas/TipoNegociacao'
 *         description: Filtrar por modalidade aceita pelo anunciante
 *       - in: query
 *         name: cidade
 *         schema: { type: string }
 *         description: Filtrar pela cidade do treinador
 *       - in: query
 *         name: uf
 *         schema:
 *           $ref: '#/components/schemas/EstadoUF'
 *         description: Filtrar pela sigla do estado (ex PR, SP)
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
 * /cartas/buscar-externa:
 *   get:
 *     summary: Busca cartas no catálogo externo (PokéWallet) e retorna os dados padronizados
 *     tags: [Cartas]
 *     parameters:
 *       - in: query
 *         name: nome
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 2
 *           example: Pikachu
 *         description: Nome (ou início do nome) do Pokémon para autocomplete
 *     responses:
 *       200:
 *         description: Lista de cartas adaptada para o padrão do PokéTrade
 *       400:
 *         description: Termo de busca muito curto ou ausente
 *       502:
 *         description: Erro de comunicação com a API externa
 */
router.get('/buscar-externa', cartaController.buscarCartasExternas);

router.get('/imagem-externa', cartaController.proxyImagemExterna);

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
 *     summary: Cadastra uma nova carta na vitrine (preenche dados da PokéWallet automaticamente se omitidos)
 *     tags: [Cartas]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             $ref: '#/components/schemas/CriarCartaInput'
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CriarCartaInput'
 *           example:
 *             nome_carta: "Charizard"
 *             estado: "Quase Nova (NM)"
 *             tipo_negociacao: "ambos"
 *             carta_desejada: "Blastoise ou Venusaur"
 *     responses:
 *       201:
 *         description: Carta cadastrada com sucesso
 *       400:
 *         description: Dados obrigatórios ausentes ou inválidos
 *       404:
 *         description: Carta não encontrada no catálogo externo
 */
router.post('/', autenticar, uploadMidias, cartaController.criarCarta);

/**
 * @openapi
 * /cartas/{id}:
 *   put:
 *     summary: Atualiza os dados de um anúncio de carta do próprio usuário
 *     tags: [Cartas]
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
 *             $ref: '#/components/schemas/AtualizarCartaInput'
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AtualizarCartaInput'
 *     responses:
 *       200:
 *         description: Carta atualizada com sucesso
 *       403:
 *         description: Sem permissão para editar esta carta
 *       404:
 *         description: Carta não encontrada
 */
router.put('/:id', autenticar, cartaController.atualizarCarta);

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
 *       403:
 *         description: Sem permissão para alterar esta carta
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
 *       403:
 *         description: Sem permissão para remover esta carta
 *       404:
 *         description: Carta não encontrada
 */
router.delete('/:id', autenticar, cartaController.removerCarta);

module.exports = router;