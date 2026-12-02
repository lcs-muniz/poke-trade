const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { verificarSenha } = require('../utils/authUtils');
const AppError = require('../utils/AppError');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const gerarRespostaSessao = (usuario) => {
  if (!process.env.JWT_SECRET) {
    throw new AppError('JWT_SECRET não configurado no servidor.', 500);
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
  if (!email || !senha) {
    throw new AppError('Informe e-mail e senha.', 400);
  }

  const usuario = await Usuario.unscoped().findOne({ where: { email: String(email).trim() } });
  if (!usuario || !usuario.senha) {
    throw new AppError('E-mail ou senha inválidos.', 401);
  }

  const confere = await verificarSenha(usuario.senha, senha);
  if (!confere) {
    throw new AppError('E-mail ou senha inválidos.', 401);
  }

  return gerarRespostaSessao(usuario);
};

const loginComGoogle = async (credential) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new AppError('GOOGLE_CLIENT_ID não configurado no servidor.', 500);
  }

  if (!credential) {
    throw new AppError('Credential do Google não enviado.', 400);
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });
  } catch {
    throw new AppError('Token do Google inválido ou expirado.', 401);
  }

  const payload = ticket.getPayload();
  const { sub, email, name, picture, email_verified } = payload;

  if (!email || !email_verified) {
    throw new AppError('A conta Google precisa possuir um e-mail verificado.', 401);
  }

  let usuario = await Usuario.findOne({ where: { google_id: sub } });

  if (!usuario) {
    usuario = await Usuario.findOne({ where: { email } });

    if (usuario) {
      usuario.google_id = sub;
      await usuario.save();
    } else {
      usuario = await Usuario.create({
        nome: name || email.split('@')[0],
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