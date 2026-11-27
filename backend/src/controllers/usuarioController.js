const usuarioService = require('../services/usuarioService');

const buscarUsuarios = async (req, res) => {
    try {
        const usuarios = await usuarioService.obterTodosUsuarios();
        return res.status(200).json({ data: usuarios });
    } catch (error) {
        console.error('Erro ao buscar usuários:', error);
        return res.status(500).json({ erro: 'Erro interno ao buscar usuários.' });
    }
};

const criarUsuario = async (req, res) => {
    try {
        const novoUsuario = await usuarioService.criarUsuario(req.body);
        return res.status(201).json(novoUsuario);
    } catch (error) {
        console.error('Erro ao criar usuário:', error);
        return res.status(400).json({ erro: 'Erro ao cadastrar usuário. Verifique os dados.' });
    }
};

const buscarUsuarioPorId = async (req, res) => {
    const { id } = req.params;
    try {
        const usuario = await usuarioService.buscarUsuarioPorId(id);
        if (!usuario) {
            return res.status(404).json({ erro: 'Usuário não encontrado.' });
        }
        return res.status(200).json(usuario);
    } catch (error) {
        console.error('Erro ao buscar usuário por ID:', error);
        return res.status(500).json({ erro: 'Erro interno ao buscar usuário.' });
    }
};

const atualizarUsuario = async (req, res) => {
    const { id } = req.params;
    const dadosAtualizados = req.body;
    try {
        const usuario = await usuarioService.atualizarUsuario(id, dadosAtualizados);
        if (!usuario) {
            return res.status(404).json({ erro: 'Usuário não encontrado.' });
        }
        return res.status(200).json(usuario);
    } catch (error) {
        console.error('Erro ao atualizar usuário:', error);
        return res.status(500).json({ erro: 'Erro interno ao atualizar usuário.' });
    }
};

const atualizarContato = async (req, res) => {
    const idUsuario = req.usuario?.id || req.body.usuario_id;
    const { contato } = req.body;

    if (!idUsuario || !contato) {
        return res.status(400).json({ erro: 'ID do usuário e contato são obrigatórios.' });
    }

    try {
        const usuario = await usuarioService.atualizarUsuario(idUsuario, { contato });
        if (!usuario) {
            return res.status(404).json({ erro: 'Usuário não encontrado.' });
        }
        return res.status(200).json(usuario);
    } catch (error) {
        console.error('Erro ao atualizar contato:', error);
        return res.status(500).json({ erro: 'Erro interno ao atualizar contato.' });
    }
};

const removerUsuario = async (req, res) => {
    const { id } = req.params;
    try {
        const usuario = await usuarioService.removerUsuario(id);
        if (!usuario) {
            return res.status(404).json({ erro: 'Usuário não encontrado.' });
        }
        return res.status(200).json({ message: 'Usuário removido com sucesso.' });
    } catch (error) {
        console.error('Erro ao remover usuário:', error);
        return res.status(500).json({ erro: 'Erro interno ao remover usuário.' });
    }
};

module.exports = {
    buscarUsuarios,
    criarUsuario,
    buscarUsuarioPorId,
    atualizarUsuario,
    atualizarContato,
    removerUsuario
};