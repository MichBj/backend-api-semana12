import { Queue, Worker } from 'bullmq';
import { redisClient } from '../config/redis';

// Definición de la cola
export const reportQueue = new Queue('reports', {
  connection: { host: 'localhost', port: 6379 }
});

// Worker: El encargado de procesar el trabajo pesado
const reportWorker = new Worker('reports', async job => {
  console.log(`Procesando reporte ID: ${job.id} para: ${job.data.email}`);
  
  // Simulación de tarea pesada (ej: generar PDF masivo)
  await new Promise(resolve => setTimeout(resolve, 5000)); 
  
  console.log(`Reporte finalizado para ${job.data.email}`);
}, { connection: { host: 'localhost', port: 6379 } });