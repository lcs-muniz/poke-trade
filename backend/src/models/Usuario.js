const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');
const { gerarHashSenha } = require('../utils/authUtils');

const UFS_BRASIL = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
    'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
    'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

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
            allowNull: true,
            unique: true
        },
        contato: {
            type: DataTypes.STRING,
            allowNull: true
        },
        cidade: {
            type: DataTypes.STRING(100),
            allowNull: true,
            validate: {
                notEmpty: {
                    msg: 'A cidade não pode ser vazia.'
                }
            },
            set(value) {
                this.setDataValue('cidade', value ? value.trim() : null);
            }
        },
        estado_uf: {
            type: DataTypes.STRING(2),
            allowNull: true,
            validate: {
                isIn: {
                    args: [UFS_BRASIL],
                    msg: 'Estado inválido. Use a sigla do estado (ex: SP, RJ, MG).'
                }
            },
            set(value) {
                this.setDataValue('estado_uf', value ? value.trim().toUpperCase() : null);
            }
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

Usuario.UFS_BRASIL = UFS_BRASIL;

module.exports = Usuario;