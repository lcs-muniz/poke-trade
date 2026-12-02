'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('propostas', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      carta_alvo_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'cartas',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      ofertante_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'usuarios',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      carta_ofertada_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'cartas',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      tipo_oferta: {
        type: Sequelize.ENUM('troca', 'venda', 'mista'),
        allowNull: false,
        defaultValue: 'troca'
      },
      valor_ofertado: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      mensagem: {
        type: Sequelize.STRING(500),
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('pendente', 'aceita', 'recusada', 'cancelada'),
        allowNull: false,
        defaultValue: 'pendente'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('propostas');
  }
};