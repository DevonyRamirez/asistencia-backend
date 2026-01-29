const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Personnel = require('./Personnel');

const Justification = sequelize.define('justification', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    personnel_id: {
        type: DataTypes.STRING(50),
        allowNull: false,
        references: {
            model: Personnel,
            key: 'id'
        }
    },
    personnel_name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    type: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
            isIn: [['Enfermo', 'Vacación', 'Personal']]
        }
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'justifications',
    timestamps: true
});

// Relación con Personnel
Justification.belongsTo(Personnel, { foreignKey: 'personnel_id' });
Personnel.hasMany(Justification, { foreignKey: 'personnel_id', onDelete: 'CASCADE', hooks: true });

module.exports = Justification;
