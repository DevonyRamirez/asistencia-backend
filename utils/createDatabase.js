const { Client } = require('pg');
require('dotenv').config();

const createDb = async () => {
    const dbName = process.env.DB_NAME || 'asistencia_db';

    // Conectar a la base de datos por defecto 'postgres' para crear la nueva DB
    const client = new Client({
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'root',
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: 'postgres' // Base de datos por defecto
    });

    try {
        await client.connect();
        console.log('🔌 Conectado a PosgreSQL...');

        // Verificar si existe la base de datos
        const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = '${dbName}'`);

        if (res.rowCount === 0) {
            console.log(`✨ Creando base de datos '${dbName}'...`);
            await client.query(`CREATE DATABASE "${dbName}"`);
            console.log('✅ Base de datos creada exitosamente.');
        } else {
            console.log(`ℹ️ La base de datos '${dbName}' ya existe.`);
        }

    } catch (err) {
        if (err.code === '28P01') {
            console.error('❌ Error de autenticación: Contraseña incorrecta para el usuario postgres.');
            console.error('   Por favor actualiza el archivo .env con la contraseña correcta.');
        } else {
            console.error('❌ Error al crear la base de datos:', err.message);
        }
    } finally {
        await client.end();
    }
};

createDb();
