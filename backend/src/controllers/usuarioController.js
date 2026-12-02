const usuarioService = require('../services/usuarioService');
const { asyncHandler } = require('../middlewares/errorHandler');

const buscarUsuarios = asyncHandler(async (req, res) => {
  const usuarios = await usuarioService.obterTodosUsuarios();
  return res.status(200).json({ data: usuarios });
});

const criarUsuario = asyncHandler(async (req, res) => {
  const novoUsuario = await usuarioService.criarUsuario(req.body);
  return res.status(201).json(novoUsuario);
});

const buscarUsuarioPorId = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const incluirPrivado = Boolean(req.usuario && Number(req.usuario.id) === Number(id));
  const usuario = await usuarioService.buscarUsuarioPorId(id, { incluirPrivado });
  return res.status(200).json(usuario);
});

const atualizarUsuario = asyncHandler(async (req, res) => {
  const usuario = await usuarioService.atualizarUsuario(
    req.params.id,
    req.usuario.id,
    req.body
  );
  return res.status(200).json(usuario);
});

const removerUsuario = asyncHandler(async (req, res) => {
  await usuarioService.removerUsuario(req.params.id, req.usuario.id);
  return res.status(200).json({ message: 'Usuário removido com sucesso.' });
});

module.exports = {
  buscarUsuarios,
  criarUsuario,
  buscarUsuarioPorId,
  atualizarUsuario,
  removerUsuario
};