const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');
const Usuario = require('./Usuario');

// Nova = Mint (M) / Quase Nova = Near Mint (NM) / Jogada = Moderately Played (MP) / Muito Jogada = Heavily Played (HP) / Danificada = Damaged (DM)
const ESTADOS_CARTA = ['Nova (M)', 'Quase Nova (NM)', 'Jogada (MP)', 'Muito Jogada (HP)', 'Danificada (DM)'];
const TIPOS_NEGOCIACAO = ['troca', 'venda', 'ambos'];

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
    midias: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    estado: {
      type: DataTypes.ENUM(...ESTADOS_CARTA),
      allowNull: false,
      defaultValue: 'Nova (M)',
      validate: {
        isIn: {
          args: [ESTADOS_CARTA],
          msg: `Estado inválido. Valores aceitos: ${ESTADOS_CARTA.join(', ')}`
        }
      }
    },
    preco_referencia: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    tipo_negociacao: {
      type: DataTypes.ENUM(...TIPOS_NEGOCIACAO),
      allowNull: false,
      defaultValue: 'ambos',
      validate: {
        isIn: {
          args: [TIPOS_NEGOCIACAO],
          msg: `Tipo inválido. Valores aceitos: ${TIPOS_NEGOCIACAO.join(', ')}`
        }
      }
    },
    carta_desejada: {
      type: DataTypes.STRING,
      allowNull: true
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

Carta.ESTADOS_CARTA = ESTADOS_CARTA;
Carta.TIPOS_NEGOCIACAO = TIPOS_NEGOCIACAO;

module.exports = Carta;