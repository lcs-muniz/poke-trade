const usuarioService = require('../services/usuarioService');
const AppError = require('../utils/AppError');
const { responderComErro } = require('../utils/errorHandler');

const garantirProprioPerfil = (req, idAlvo, mensagem) => {
    if (req.usuario && req.usuario.id !== Number(idAlvo)) {
        throw new AppError(mensagem, 403);
    }
};

const buscarUsuarios = async (req, res) => {
    try {
        const usuarios = await usuarioService.obterTodosUsuarios();
        return res.status(200).json({ data: usuarios });
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao buscar usuários.');
    }
};

const criarUsuario = async (req, res) => {
    try {
        const novoUsuario = await usuarioService.criarUsuario(req.body);
        return res.status(201).json(novoUsuario);
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao cadastrar usuário.');
    }
};

const buscarUsuarioPorId = async (req, res) => {
    try {
        const usuario = await usuarioService.buscarUsuarioPorId(req.params.id);
        return res.status(200).json(usuario);
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao buscar usuário.');
    }
};

const atualizarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        garantirProprioPerfil(req, id, 'Você só pode editar o seu próprio perfil.');

        const usuario = await usuarioService.atualizarUsuario(id, req.body);
        return res.status(200).json(usuario);
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao atualizar usuário.');
    }
};

const removerUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        garantirProprioPerfil(req, id, 'Você só pode remover a sua própria conta.');

        await usuarioService.removerUsuario(id);
        return res.status(200).json({ message: 'Usuário removido com sucesso.' });
    } catch (error) {
        return responderComErro(res, error, 'Erro interno ao remover usuário.');
    }
};

module.exports = {
    buscarUsuarios,
    criarUsuario,
    buscarUsuarioPorId,
    atualizarUsuario,
    removerUsuario
};