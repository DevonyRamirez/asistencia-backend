const { Personnel } = require('../models');

exports.getAllPersonnel = async (req, res) => {
    try {
        const personnel = await Personnel.findAll({
            order: [['name', 'ASC']]
        });
        res.json(personnel);
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

exports.getPersonnelById = async (req, res) => {
    try {
        const personnel = await Personnel.findByPk(req.params.id);
        if (!personnel) {
            return res.status(404).json({ error: { message: 'Personal no encontrado' } });
        }
        res.json(personnel);
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

exports.createPersonnel = async (req, res) => {
    try {
        const { id, name, start_date, end_date } = req.body;
        const personnel = await Personnel.create({ id, name, start_date, end_date });
        res.status(201).json(personnel);
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

exports.updatePersonnel = async (req, res) => {
    try {
        const { name, start_date, end_date } = req.body;
        const personnel = await Personnel.findByPk(req.params.id);
        if (!personnel) {
            return res.status(404).json({ error: { message: 'Personal no encontrado' } });
        }
        await personnel.update({ name, start_date, end_date });
        res.json(personnel);
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};
exports.deletePersonnel = async (req, res) => {
    try {
        const personnel = await Personnel.findByPk(req.params.id);
        if (!personnel) {
            return res.status(404).json({ error: { message: 'Personal no encontrado' } });
        }
        await personnel.destroy();
        res.json({ message: 'Personal eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};
