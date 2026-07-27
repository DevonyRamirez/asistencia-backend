const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { sequelize, testConnection } = require('./config/database');
const attendanceRoutes = require('./routes/attendance');
const personnelRoutes = require('./routes/personnel');
const justificationsRoutes = require('./routes/justifications');
const holidaysRoutes = require('./routes/holidays');
const settingsRoutes = require('./routes/settings');

const app = express();

// Middleware
app.use(cors()); // Permitir todos los orÃ­genes para evitar bloqueos de CORS en Vercel
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Estado de inicializaciÃ³n
let dbStatus = 'Iniciando...';
let dbError = null;
let serverStartTime = new Date().toISOString();

app.get('/', (req, res) => {
    res.json({
        status: 'OK',
        service: 'LabCheck API',
        health: '/api/health'
    });
});
// Health check (AL PRINCIPIO PARA DIAGNÃ“STICO)
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        serverStartTime,
        currentTime: new Date().toISOString(),
        database: {
            status: dbStatus,
            error: dbError,
            connected: dbStatus === 'OK'
        },
        env: process.env.NODE_ENV
    });
});

// Routes
app.use('/api/attendance', attendanceRoutes);
app.use('/api/personnel', personnelRoutes);
app.use('/api/justifications', justificationsRoutes);
app.use('/api/holidays', holidaysRoutes);
app.use('/api/settings', settingsRoutes);


// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error CrÃ­tico:', err);
    res.status(err.status || 500).json({
        error: {
            message: err.message || 'Error interno del servidor',
            type: err.name
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: { message: 'Ruta no encontrada en el backend' } });
});

// GestiÃ³n de base de datos para Serverless
const initDB = async () => {
    console.log('ðŸ”„ Iniciando conexiÃ³n a DB...');
    try {
        await testConnection();
        console.log('âœ… DB Conectada');
        await sequelize.sync();
        console.log('âœ… Tablas sincronizadas');
        dbStatus = 'OK';
    } catch (err) {
        console.error('âŒ Error CRÃTICO inicializando DB:', err);
        // Log detailed error for Vercel
        console.error(JSON.stringify(err, null, 2));
        dbStatus = 'Error';
        dbError = err.message;
    }
};

initDB();

// IMPORTANTE: En Vercel NO se usa app.listen()
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
        console.log(`ðŸš€ Servidor local en http://localhost:${PORT}`);
    });
}

module.exports = app;
