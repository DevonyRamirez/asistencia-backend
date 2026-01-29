const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Personnel = sequelize.define('personnel', {
    id: {
        type: DataTypes.STRING(50),
        primaryKey: true,
        allowNull: false
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    start_date: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    end_date: {
        type: DataTypes.DATEONLY,
        allowNull: true
    }
}, {
    tableName: 'personnel',
    timestamps: true
});

module.exports = Personnel;
