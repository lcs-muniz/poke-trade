const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');
const Usuario = require('./Usuario');
const Carta = require('./Carta');

const TIPOS_OFERTA = ['troca', 'venda', 'mista'];
const STATUS_PROPOSTA = ['pendente', 'aceita', 'recusada', 'cancelada'];

class Proposta extends Model {}

Proposta.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    carta_alvo_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    ofertante_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    carta_ofertada_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    tipo_oferta: {
      type: DataTypes.ENUM(...TIPOS_OFERTA),
      allowNull: false,
      defaultValue: 'troca',
      validate: {
        isIn: {
          args: [TIPOS_OFERTA],
          msg: `Tipo de oferta inválido. Valores aceitos: ${TIPOS_OFERTA.join(', ')}`
        }
      }
    },
    valor_ofertado: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    mensagem: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM(...STATUS_PROPOSTA),
      allowNull: false,
      defaultValue: 'pendente',
      validate: {
        isIn: {
          args: [STATUS_PROPOSTA],
          msg: `Status inválido. Valores aceitos: ${STATUS_PROPOSTA.join(', ')}`
        }
      }
    }
  },
  {
    sequelize,
    modelName: 'Proposta',
    tableName: 'propostas',
    timestamps: true
  }
);

Carta.hasMany(Proposta, { foreignKey: 'carta_alvo_id', as: 'propostas_recebidas', onDelete: 'CASCADE' });
Proposta.belongsTo(Carta, { foreignKey: 'carta_alvo_id', as: 'carta_alvo' });

Carta.hasMany(Proposta, { foreignKey: 'carta_ofertada_id', as: 'propostas_ofertadas', onDelete: 'SET NULL' });
Proposta.belongsTo(Carta, { foreignKey: 'carta_ofertada_id', as: 'carta_ofertada' });

Usuario.hasMany(Proposta, { foreignKey: 'ofertante_id', as: 'propostas_enviadas', onDelete: 'CASCADE' });
Proposta.belongsTo(Usuario, { foreignKey: 'ofertante_id', as: 'ofertante' });

Proposta.TIPOS_OFERTA = TIPOS_OFERTA;
Proposta.STATUS_PROPOSTA = STATUS_PROPOSTA;

module.exports = Proposta;