import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize({
  dialect: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  database: process.env.DB_NAME || 'appo',
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1230',
  
  // Mejores prácticas 2025-2026: Connection Pooling automático
  pool: {
    max: 10,          // Máximo 10 conexiones simultáneas (ajusta según tu tráfico)
    min: 0,           // Mínimo 0 para ahorrar recursos en bajo tráfico
    acquire: 30000,   // Tiempo máximo esperando una conexión libre (ms)
    idle: 10000,      // Cierra conexiones inactivas después de 10s
  },
  
  // Logging: útil para ver queries en desarrollo (desactiva en prod)
  logging: console.log,
  
  // Opcional: define timezone si tu app lo necesita
  timezone: '-05:00',  // Ecuador/Perú/Colombia, ajusta según tu zona
});

export default sequelize;