const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { verificarSenha } = require('../utils/authUtils');

const gerarToken = (usuario) => {
  return jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const loginTradicional = async (email, senha) => {
  const usuario = await Usuario.scope('comSenha').findOne({ where: { email } });

  if (!usuario || !usuario.senha) {
    throw new Error('E-mail ou senha inválidos.');
  }

  const senhaValida = await verificarSenha(usuario.senha, senha);
  if (!senhaValida) {
    throw new Error('E-mail ou senha inválidos.');
  }

  return {
    token: gerarToken(usuario),
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      contato: usuario.contato,
    },
  };
};

module.exports = { loginTradicional };