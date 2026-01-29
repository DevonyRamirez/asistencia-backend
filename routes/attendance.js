const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');

// POST /api/attendance/import - Importar datos de asistencia
router.post('/import', attendanceController.importAttendance);

// GET /api/attendance/:year/:month - Obtener datos por mes
router.get('/:year/:month', attendanceController.getAttendanceByMonth);

// GET /api/attendance/:year - Obtener datos por año
router.get('/:year', attendanceController.getAttendanceByYear);

// GET /api/attendance/personnel/:id/:year/:month - Obtener asistencia de un empleado
router.get('/personnel/:id/:year/:month', attendanceController.getPersonnelAttendance);

// GET /api/attendance/summary/months - Obtener meses con datos
router.get('/summary/months', attendanceController.getImportedMonths);

module.exports = router;
