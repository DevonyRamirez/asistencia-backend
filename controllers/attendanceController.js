const { Personnel, AttendanceRecord } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Importar datos de asistencia para un mes específico
 * Optimizada para Vercel/Serverless usando transacciones y operaciones por lotes
 */
exports.importAttendance = async (req, res) => {
    let transaction;
    try {
        const { data, year, month } = req.body;
        console.log(`Import request: ${data?.length} records for ${month}/${year}`);

        if (!data || !Array.isArray(data) || year === undefined || month === undefined) {
            return res.status(400).json({ error: { message: 'Datos inválidos' } });
        }

        // Iniciar transacción
        transaction = await sequelize.transaction();

        // 1. Extraer personal único para creación masiva
        const uniquePersonnel = [];
        const seenIds = new Set();

        data.forEach(record => {
            if (!seenIds.has(record.personnelId)) {
                seenIds.add(record.personnelId);
                uniquePersonnel.push({
                    id: record.personnelId,
                    name: record.personnelName
                });
            }
        });

        // Crear/Actualizar personal en lote (Ignore si ya existe)
        await Personnel.bulkCreate(uniquePersonnel, {
            updateOnDuplicate: ['name'],
            transaction
        });

        // 2. Preparar registros de asistencia para upsert masivo
        const attendanceData = data.map(record => ({
            personnel_id: record.personnelId,
            date: record.date,
            entry_time: record.entry,
            exit_time: record.exit,
            hours_worked: record.hours,
            status: record.status,
            month: month,
            year: year
        }));

        // Upsert masivo de asistencia
        // PostgreSQL: ON CONFLICT (personnel_id, date) DO UPDATE SET ...
        const results = await AttendanceRecord.bulkCreate(attendanceData, {
            updateOnDuplicate: ['entry_time', 'exit_time', 'hours_worked', 'status', 'month', 'year'],
            transaction
        });

        // Confirmar transacción
        await transaction.commit();

        res.json({
            success: true,
            message: `Importación completada exitosamente`,
            recordsProcessed: results.length
        });
    } catch (error) {
        // Revertir si hay error
        if (transaction) await transaction.rollback();
        console.error('Error en importAttendance:', error);
        res.status(500).json({ error: { message: error.message } });
    }
};

/**
 * Obtener datos de asistencia por mes
 */
exports.getAttendanceByMonth = async (req, res) => {
    try {
        const { year, month } = req.params;
        console.log(`Getting attendance for ${month}/${year}`);

        // 1. Obtener todo el personal primero
        const allPersonnel = await Personnel.findAll({
            attributes: ['id', 'name', 'start_date', 'end_date']
        });

        // 2. Obtener los registros de asistencia
        const records = await AttendanceRecord.findAll({
            where: {
                year: parseInt(year),
                month: parseInt(month)
            },
            order: [['date', 'ASC']]
        });

        // 3. Inicializar groupedData con todo el personal
        const groupedData = {};
        allPersonnel.forEach(p => {
            groupedData[p.id] = {
                id: p.id,
                name: p.name,
                start_date: p.start_date,
                end_date: p.end_date,
                dailyRecords: []
            };
        });

        // 4. Llenar con registros existentes
        records.forEach(record => {
            if (groupedData[record.personnel_id]) {
                groupedData[record.personnel_id].dailyRecords.push({
                    date: record.date,
                    entry: record.entry_time,
                    exit: record.exit_time,
                    hours: parseFloat(record.hours_worked) || 0,
                    status: record.status
                });
            }
        });

        res.json(groupedData);
    } catch (error) {
        console.error('Error en getAttendanceByMonth:', error);
        res.status(500).json({ error: { message: error.message } });
    }
};

/**
 * Obtener datos de asistencia por año (para ranking anual)
 */
exports.getAttendanceByYear = async (req, res) => {
    try {
        const { year } = req.params;
        console.log(`Getting attendance for year ${year}`);

        // 1. Obtener todo el personal
        const allPersonnel = await Personnel.findAll({
            attributes: ['id', 'name', 'start_date', 'end_date']
        });

        // 2. Obtener registros del año
        const records = await AttendanceRecord.findAll({
            where: {
                year: parseInt(year)
            },
            order: [['date', 'ASC']]
        });

        // 3. Inicializar
        const groupedData = {};
        allPersonnel.forEach(p => {
            groupedData[p.id] = {
                id: p.id,
                name: p.name,
                start_date: p.start_date,
                end_date: p.end_date,
                dailyRecords: []
            };
        });

        // 4. Llenar
        records.forEach(record => {
            if (groupedData[record.personnel_id]) {
                groupedData[record.personnel_id].dailyRecords.push({
                    date: record.date,
                    entry: record.entry_time,
                    exit: record.exit_time,
                    hours: parseFloat(record.hours_worked) || 0,
                    status: record.status
                });
            }
        });

        res.json(groupedData);
    } catch (error) {
        console.error('Error en getAttendanceByYear:', error);
        res.status(500).json({ error: { message: error.message } });
    }
};

/**
 * Obtener asistencia de un empleado específico
 */
exports.getPersonnelAttendance = async (req, res) => {
    try {
        const { id, year, month } = req.params;

        const records = await AttendanceRecord.findAll({
            where: {
                personnel_id: id,
                year: parseInt(year),
                month: parseInt(month)
            },
            include: [{
                model: Personnel,
                attributes: ['id', 'name', 'start_date', 'end_date']
            }],
            order: [['date', 'ASC']]
        });

        if (records.length === 0) {
            // Si no hay registros, al menos intentamos obtener la info del personal
            const person = await Personnel.findByPk(id);
            if (!person) {
                return res.status(404).json({ error: { message: 'Personal no encontrado' } });
            }
            return res.json({
                id: person.id,
                name: person.name,
                start_date: person.start_date,
                end_date: person.end_date,
                dailyRecords: []
            });
        }

        const result = {
            id: records[0].personnel_id,
            name: records[0].personnel.name,
            start_date: records[0].personnel.start_date,
            end_date: records[0].personnel.end_date,
            dailyRecords: records.map(record => ({
                date: record.date,
                entry: record.entry_time,
                exit: record.exit_time,
                hours: parseFloat(record.hours_worked) || 0,
                status: record.status
            }))
        };

        res.json(result);
    } catch (error) {
        console.error('Error en getPersonnelAttendance:', error);
        res.status(500).json({ error: { message: error.message } });
    }
};

/**
 * Eliminar datos de un mes
 */
exports.deleteMonthData = async (req, res) => {
    try {
        const { year, month } = req.params;

        const deleted = await AttendanceRecord.destroy({
            where: {
                year: parseInt(year),
                month: parseInt(month)
            }
        });

        res.json({
            success: true,
            message: `${deleted} registros eliminados`,
            deleted
        });
    } catch (error) {
        console.error('Error en deleteMonthData:', error);
        res.status(500).json({ error: { message: error.message } });
    }
};

/**
 * Obtener lista de meses que tienen datos
 */
exports.getImportedMonths = async (req, res) => {
    try {
        const results = await AttendanceRecord.findAll({
            attributes: [
                'year',
                ['month', 'month'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['year', 'month'],
            order: [
                ['year', 'DESC'],
                ['month', 'DESC']
            ],
            raw: true
        });

        res.json(results);
    } catch (error) {
        console.error('Error en getImportedMonths:', error);
        res.status(500).json({ error: { message: error.message } });
    }
};
