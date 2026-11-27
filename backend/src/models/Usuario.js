const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');
const { gerarHashSenha } = require('../utils/authUtils');

class Usuario extends Model {}

Usuario.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nome: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    senha: {
      type: DataTypes.STRING,
      allowNull: true
    },
    google_id: {
      type: DataTypes.STRING,
      allowNull: true
    },
    contato: {
      type: DataTypes.STRING,
      allowNull: true
    },
    foto: {
      type: DataTypes.STRING,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Usuario',
    tableName: 'usuarios',
    timestamps: true,
    defaultScope: {
      attributes: { exclude: ['senha'] }
    },
    scopes: {
      comSenha: {
        attributes: { include: ['senha'] }
      }
    },
    hooks: {
      beforeSave: async (usuario) => {
        if (usuario.changed('senha') && usuario.senha) {
          usuario.senha = await gerarHashSenha(usuario.senha);
        }
      }
    }
  }
);

module.exports = Usuario;