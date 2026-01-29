const { Holiday, WorkingDay, Setting } = require('../models');

// Holidays
exports.getAllHolidays = async (req, res) => {
    try {
        const holidays = await Holiday.findAll({ order: [['date', 'ASC']] });
        res.json(holidays);
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

exports.createHoliday = async (req, res) => {
    try {
        const { date, name } = req.body;
        const holiday = await Holiday.create({ date, name });
        res.status(201).json(holiday);
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

exports.deleteHoliday = async (req, res) => {
    try {
        const deleted = await Holiday.destroy({ where: { id: req.params.id } });
        if (!deleted) {
            return res.status(404).json({ error: { message: 'Feriado no encontrado' } });
        }
        res.json({ success: true, message: 'Feriado eliminado' });
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

// Settings
exports.getSettings = async (req, res) => {
    try {
        const settings = await Setting.findAll();
        const settingsObj = {};
        settings.forEach(s => {
            settingsObj[s.key] = s.value;
        });
        res.json(settingsObj);
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

exports.updateSettings = async (req, res) => {
    try {
        const updates = req.body;
        for (const [key, value] of Object.entries(updates)) {
            await Setting.upsert({ key, value });
        }
        res.json({ success: true, message: 'Configuración actualizada' });
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

// Working Days
exports.getWorkingDays = async (req, res) => {
    try {
        const { year, month } = req.params;
        const workingDay = await WorkingDay.findOne({
            where: { year: parseInt(year), month: parseInt(month) }
        });
        res.json(workingDay || null);
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

exports.updateWorkingDays = async (req, res) => {
    try {
        const { year, month } = req.params;
        const { working_dates } = req.body;

        const [workingDay, created] = await WorkingDay.upsert({
            year: parseInt(year),
            month: parseInt(month),
            working_dates
        });

        res.json({ success: true, workingDay, created });
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};
