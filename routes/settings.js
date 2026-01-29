const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');

// Settings
router.get('/', settingsController.getSettings);
router.put('/', settingsController.updateSettings);

// Working Days
router.get('/working-days/:year/:month', settingsController.getWorkingDays);
router.put('/working-days/:year/:month', settingsController.updateWorkingDays);

module.exports = router;
