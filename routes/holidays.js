const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');

// Holidays
router.get('/holidays', settingsController.getAllHolidays);
router.post('/holidays', settingsController.createHoliday);
router.delete('/holidays/:id', settingsController.deleteHoliday);

module.exports = router;
