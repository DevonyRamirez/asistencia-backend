const { Justification } = require('../models');

exports.getAllJustifications = async (req, res) => {
    try {
        const justifications = await Justification.findAll({
            order: [['created_at', 'DESC']]
        });
        res.json(justifications);
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

exports.createJustification = async (req, res) => {
    try {
        const { personnel_id, personnel_name, date, type, description } = req.body;
        const justification = await Justification.create({
            personnel_id,
            personnel_name,
            date,
            type,
            description
        });
        res.status(201).json(justification);
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

exports.deleteJustification = async (req, res) => {
    try {
        const deleted = await Justification.destroy({
            where: { id: req.params.id }
        });
        if (!deleted) {
            return res.status(404).json({ error: { message: 'Justificación no encontrada' } });
        }
        res.json({ success: true, message: 'Justificación eliminada' });
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};

exports.updateJustification = async (req, res) => {
    try {
        const { id } = req.params;
        const { date, type, description } = req.body;
        const justification = await Justification.findByPk(id);

        if (!justification) {
            return res.status(404).json({ error: { message: 'Justificación no encontrada' } });
        }

        await justification.update({
            date,
            type,
            description
        });

        res.json(justification);
    } catch (error) {
        res.status(500).json({ error: { message: error.message } });
    }
};
