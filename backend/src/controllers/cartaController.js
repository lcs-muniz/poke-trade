const Carta = require('../models/Carta');
const cartaService = require('../services/cartaService');
const pokemonApiService = require('../services/pokemonApiService');
const { responderComErro } = require('../utils/errorHandler');

const listarOpcoes = (req, res) => {
    return res.status(200).json({
        estados: Carta.ESTADOS_CARTA,
        tipos_negociacao: Carta.TIPOS_NEGOCIACAO
    });
};

const buscarCartas = async (req, res) => {
    try {
        const { nome, estado, cidade, uf, tipo_negociacao } = req.query;
        const cartas = await cartaService.obterTodasCartas({ nome, estado, cidade, uf, tipo_negociacao });
        return res.status(200).json({ data: cartas });
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao buscar cartas.');
    }
};

const buscarMinhasCartas = async (req, res) => {
    try {
        const idUsuario = req.usuario?.id || req.params.usuarioId;
        const cartas = await cartaService.obterCartasPorUsuario(idUsuario);
        return res.status(200).json({ data: cartas });
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao buscar cartas do usuário.');
    }
};

const buscarCartaPorId = async (req, res) => {
    try {
        const carta = await cartaService.buscarCartaPorId(req.params.id);
        return res.status(200).json(carta);
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao buscar carta.');
    }
};

const criarCarta = async (req, res) => {
    try {
        const dadosCarta = {
            ...req.body,
            usuario_id: req.usuario?.id || req.body.usuario_id
        };

        const novaCarta = await cartaService.criarCarta(dadosCarta);
        return res.status(201).json(novaCarta);
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao cadastrar carta.');
    }
};

const atualizarCarta = async (req, res) => {
    try {
        const carta = await cartaService.atualizarCarta(req.params.id, req.body, req.usuario?.id);
        return res.status(200).json(carta);
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao atualizar carta.');
    }
};

const marcarComoTrocada = async (req, res) => {
    try {
        const carta = await cartaService.marcarComoTrocada(req.params.id, req.usuario?.id);
        return res.status(200).json(carta);
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao atualizar status da carta.');
    }
};

const buscarCartasExternas = async (req, res) => {
    try {
        const { nome = '' } = req.query;
        const resultados = await pokemonApiService.buscarCartasNaApiExterna(String(nome));
        return res.status(200).json({ data: resultados });
    } catch (error) {
        return responderComErro(res, error, 'Não foi possível consultar o catálogo externo no momento.');
    }
};

const removerCarta = async (req, res) => {
    try {
        await cartaService.removerCarta(req.params.id, req.usuario?.id);
        return res.status(200).json({ message: 'Carta removida com sucesso.' });
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao remover carta.');
    }
};

module.exports = {
    listarOpcoes,
    buscarCartas,
    buscarMinhasCartas,
    buscarCartaPorId,
    criarCarta,
    atualizarCarta,
    marcarComoTrocada,
    removerCarta,
    buscarCartasExternas
};