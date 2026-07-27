const { Sequelize } = require('sequelize');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

// Prioridad de variables de entorno para la base de datos
let dbUrl = process.env.DATABASE_URL || process.env.DATABASE_URL_UNPOOLED;

// Limpiar comillas si existen (común en Vercel/Neon integration)
if (dbUrl && (dbUrl.startsWith("'") || dbUrl.startsWith('"'))) {
    dbUrl = dbUrl.substring(1, dbUrl.length - 1);
}

// La URL de Supabase suele incluir sslmode=require. En versiones recientes de
// pg ese parametro puede forzar la validacion del certificado y sobrescribir
// rejectUnauthorized. Dejamos que Sequelize configure SSL explicitamente.
if (dbUrl) {
    try {
        const parsedUrl = new URL(dbUrl);
        parsedUrl.searchParams.delete('sslmode');
        dbUrl = parsedUrl.toString();
    } catch {
        // Sequelize mostrara un error descriptivo si la URL no es valida.
    }
}

const pg = require('pg');

const sequelizeOptions = {
    dialect: 'postgres',
    dialectModule: pg,
    logging: isProduction ? false : console.log,
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    },
    dialectOptions: {
        connectTimeout: 60000 // 60 seconds
    },
    define: {
        underscored: true,
        freezeTableName: true,
        timestamps: true
    }
};

// Si estamos en producción o tenemos una URL, activar SSL
if (isProduction || dbUrl) {
    sequelizeOptions.dialectOptions = {
        ...sequelizeOptions.dialectOptions,
        ssl: {
            require: true,
            rejectUnauthorized: false
        }
    };
}

const sequelize = dbUrl
    ? new Sequelize(dbUrl, sequelizeOptions)
    : new Sequelize({
        ...sequelizeOptions,
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'asistencia_db',
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
    });

// Probar conexión
const testConnection = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Conexión a PostgreSQL establecida correctamente.');
    } catch (error) {
        console.error('❌ Error al conectar a PostgreSQL:', error.message);
        if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('sslmode=require')) {
            console.warn('⚠️ Sugerencia: Si estás usando Neon.tech, asegúrate de que DATABASE_URL termine con ?sslmode=require');
        }
        console.error('   Verifique que el servidor PostgreSQL esté corriendo y las credenciales sean correctas.');
        throw error; // Re-lanzar para que initDB lo capture
    }
};

module.exports = { sequelize, testConnection };
