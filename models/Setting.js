const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Setting = sequelize.define('setting', {
    key: {
        type: DataTypes.STRING(100),
        primaryKey: true,
        allowNull: false
    },
    value: {
        type: DataTypes.TEXT,
        allowNull: false,
        get() {
            const rawValue = this.getDataValue('value');
            try {
                return JSON.parse(rawValue);
            } catch {
                return rawValue;
            }
        },
        set(value) {
            this.setDataValue('value', typeof value === 'string' ? value : JSON.stringify(value));
        }
    }
}, {
    tableName: 'settings',
    timestamps: true
});

module.exports = Setting;
