const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { verificarSenha } = require('../utils/authUtils');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const gerarRespostaSessao = (usuario) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET não configurado no servidor.');
  }

  const token = jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return {
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      contato: usuario.contato,
      cidade: usuario.cidade,
      estado_uf: usuario.estado_uf,
      foto: usuario.foto
    }
  };
};

const login = async (email, senha) => {
  const usuario = await Usuario.unscoped().findOne({ where: { email } });
  if (!usuario || !usuario.senha) {
    throw new Error('CREDENCIAIS_INVALIDAS');
  }

  const confere = await verificarSenha(usuario.senha, senha);
  if (!confere) {
    throw new Error('CREDENCIAIS_INVALIDAS');
  }

  return gerarRespostaSessao(usuario);
};

const loginComGoogle = async (credential) => {
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID
  });

  const payload = ticket.getPayload();
  const { sub, email, name, picture, email_verified } = payload;

  if (!email_verified) {
    throw new Error('EMAIL_NAO_VERIFICADO');
  }

  let usuario = await Usuario.findOne({ where: { google_id: sub } });

  if (!usuario) {
    usuario = await Usuario.findOne({ where: { email } });

    if (usuario) {
      usuario.google_id = sub;
      await usuario.save();
    } else {
      usuario = await Usuario.create({
        nome: name,
        email,
        google_id: sub,
        foto: picture || null
      });
    }
  }

  if (!usuario.foto && picture) {
    usuario.foto = picture;
    await usuario.save();
  }

  return gerarRespostaSessao(usuario);
};

module.exports = { login, loginComGoogle };