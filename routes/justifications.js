const express = require('express');
const router = express.Router();
const justificationsController = require('../controllers/justificationsController');

router.get('/', justificationsController.getAllJustifications);
router.post('/', justificationsController.createJustification);
router.put('/:id', justificationsController.updateJustification);
router.delete('/:id', justificationsController.deleteJustification);

module.exports = router;
