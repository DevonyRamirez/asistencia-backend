const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const WorkingDay = sequelize.define('working_day', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    year: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    month: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    working_dates: {
        type: DataTypes.TEXT,
        allowNull: false,
        get() {
            const rawValue = this.getDataValue('working_dates');
            return rawValue ? JSON.parse(rawValue) : [];
        },
        set(value) {
            this.setDataValue('working_dates', JSON.stringify(value));
        }
    }
}, {
    tableName: 'working_days',
    timestamps: true,
    indexes: [
        {
            unique: true,
            fields: ['year', 'month']
        }
    ]
});

module.exports = WorkingDay;
