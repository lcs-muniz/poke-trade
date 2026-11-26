const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');
const Usuario = require('./Usuario');

class Carta extends Model {}

Carta.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    usuario_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    api_carta_id: {
      type: DataTypes.STRING,
      allowNull: false
    },
    nome_carta: {
      type: DataTypes.STRING,
      allowNull: false
    },
    colecao: {
      type: DataTypes.STRING,
      allowNull: true
    },
    imagem_oficial_url: {
      type: DataTypes.STRING,
      allowNull: false
    },
    foto_real_url: {
      type: DataTypes.STRING,
      allowNull: true
    },
    estado: {
      type: DataTypes.ENUM('Nova', 'Quase Nova', 'Jogada', 'Danificada'),
      defaultValue: 'Quase Nova'
    },
    carta_desejada: {
      type: DataTypes.STRING,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('disponivel', 'trocada'),
      defaultValue: 'disponivel'
    }
  },
  {
    sequelize,
    modelName: 'Carta',
    tableName: 'cartas',
    timestamps: true
  }
);

Usuario.hasMany(Carta, { foreignKey: 'usuario_id', as: 'cartas' });
Carta.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

module.exports = Carta;