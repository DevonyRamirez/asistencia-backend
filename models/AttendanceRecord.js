const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Personnel = require('./Personnel');

const AttendanceRecord = sequelize.define('attendance_record', {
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
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    entry_time: {
        type: DataTypes.TIME,
        allowNull: true
    },
    exit_time: {
        type: DataTypes.TIME,
        allowNull: true
    },
    hours_worked: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
    },
    status: {
        type: DataTypes.STRING(50),
        allowNull: true,
        defaultValue: 'complete'
    },
    month: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    year: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'attendance_records',
    timestamps: true,
    indexes: [
        {
            unique: true,
            fields: ['personnel_id', 'date']
        },
        {
            fields: ['year', 'month']
        }
    ]
});

// Relación con Personnel
AttendanceRecord.belongsTo(Personnel, { foreignKey: 'personnel_id' });
Personnel.hasMany(AttendanceRecord, { foreignKey: 'personnel_id', onDelete: 'CASCADE', hooks: true });

module.exports = AttendanceRecord;
