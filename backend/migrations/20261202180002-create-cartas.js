'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cartas', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      usuario_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'usuarios',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      api_carta_id: {
        type: Sequelize.STRING,
        allowNull: false
      },
      nome_carta: {
        type: Sequelize.STRING,
        allowNull: false
      },
      colecao: {
        type: Sequelize.STRING,
        allowNull: true
      },
      imagem_oficial_url: {
        type: Sequelize.STRING,
        allowNull: false
      },
      foto_real_url: {
        type: Sequelize.STRING,
        allowNull: true
      },
      midias: {
        type: Sequelize.JSON,
        allowNull: true
      },
      estado: {
        type: Sequelize.ENUM(
          'Nova (M)',
          'Quase Nova (NM)',
          'Jogada (MP)',
          'Muito Jogada (HP)',
          'Danificada (DM)'
        ),
        allowNull: false,
        defaultValue: 'Nova (M)'
      },
      preco_referencia: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      tipo_negociacao: {
        type: Sequelize.ENUM('troca', 'venda', 'ambos'),
        allowNull: false,
        defaultValue: 'ambos'
      },
      carta_desejada: {
        type: Sequelize.STRING,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('disponivel', 'trocada'),
        allowNull: false,
        defaultValue: 'disponivel'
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
    await queryInterface.dropTable('cartas');
  }
};