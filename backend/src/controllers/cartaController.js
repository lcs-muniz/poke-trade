const cartaService = require('../services/cartaService');

const buscarCartas = async (req, res) => {
    try {
        const { nome, estado } = req.query;
        const cartas = await cartaService.obterTodasCartas({ nome, estado });
        return res.status(200).json({ data: cartas });
    } catch (error) {
        console.error('Erro ao buscar cartas:', error);
        return res.status(500).json({ erro: 'Erro interno ao buscar cartas.' });
    }
};

const buscarMinhasCartas = async (req, res) => {
    try {
        const idUsuario = req.usuario?.id || req.params.usuarioId;
        const cartas = await cartaService.obterCartasPorUsuario(idUsuario);
        return res.status(200).json({ data: cartas });
    } catch (error) {
        console.error('Erro ao buscar minhas cartas:', error);
        return res.status(500).json({ erro: 'Erro interno ao buscar cartas do usuário.' });
    }
};

const buscarCartaPorId = async (req, res) => {
    const { id } = req.params;
    try {
        const carta = await cartaService.buscarCartaPorId(id);
        if (!carta) {
            return res.status(404).json({ erro: 'Carta não encontrada.' });
        }
        return res.status(200).json(carta);
    } catch (error) {
        console.error('Erro ao buscar carta por ID:', error);
        return res.status(500).json({ erro: 'Erro interno ao buscar carta.' });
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
        console.error('Erro ao criar carta:', error);
        return res.status(400).json({ erro: 'Erro ao cadastrar carta. Verifique os dados.' });
    }
};

const atualizarCarta = async (req, res) => {
    const { id } = req.params;
    const dadosAtualizados = req.body;
    try {
        const carta = await cartaService.atualizarCarta(id, dadosAtualizados);
        if (!carta) {
            return res.status(404).json({ erro: 'Carta não encontrada.' });
        }
        return res.status(200).json(carta);
    } catch (error) {
        console.error('Erro ao atualizar carta:', error);
        return res.status(500).json({ erro: 'Erro interno ao atualizar carta.' });
    }
};

const marcarComoTrocada = async (req, res) => {
    const { id } = req.params;
    try {
        const carta = await cartaService.atualizarCarta(id, { status: 'trocada' });
        if (!carta) {
            return res.status(404).json({ erro: 'Carta não encontrada.' });
        }
        return res.status(200).json(carta);
    } catch (error) {
        console.error('Erro ao marcar carta como trocada:', error);
        return res.status(500).json({ erro: 'Erro interno ao atualizar status da carta.' });
    }
};

const removerCarta = async (req, res) => {
    const { id } = req.params;
    try {
        const carta = await cartaService.removerCarta(id);
        if (!carta) {
            return res.status(404).json({ erro: 'Carta não encontrada.' });
        }
        return res.status(200).json({ message: 'Carta removida com sucesso.' });
    } catch (error) {
        console.error('Erro ao remover carta:', error);
        return res.status(500).json({ erro: 'Erro interno ao remover carta.' });
    }
};

module.exports = {
    buscarCartas,
    buscarMinhasCartas,
    buscarCartaPorId,
    criarCarta,
    atualizarCarta,
    marcarComoTrocada,
    removerCarta
};