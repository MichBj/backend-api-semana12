import express from 'express';
import dotenv from 'dotenv';
import sequelize from './config/database'; 
import Product, { getProductLoader } from './models/Product'; // IMPORTANTE: Importar getProductLoader
import { cacheMiddleware } from './middlewares/cache'; 
import { dataLoaderMiddleware } from './middlewares/dataloader'; 
import { redisClient } from './config/redis';
import { reportQueue } from './queues/reportQueue';
import Role from './models/Role';
const app = express();

dotenv.config();

const PORT = process.env.PORT || 3000;

// Configuración de Middlewares Globales
app.use(express.json());
app.use(dataLoaderMiddleware); // Inyecta los loaders en req para cumplir Actividad C

// --- ACTIVIDAD B: Caché de consultas repetitivas ---
app.get('/products', cacheMiddleware, async (req, res) => {
  console.log('Fetching products from DB');
  try {
    const products = await Product.findAll();
    res.json({ success: true, data: products });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.post('/products', async (req, res) => {
  try {
    const newProduct = await Product.create(req.body);
    // Invalidación de caché al crear un recurso nuevo
    await redisClient.del('cache:/products'); 
    res.status(201).json({ success: true, data: newProduct });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// --- ACTIVIDAD C: Prevención del problema N+1 (DataLoader) ---
app.get('/product/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    // Usamos la función importada para obtener el loader del request actual
    const loader = getProductLoader(req); 
    const product = await loader.load(id);

    if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// --- ACTIVIDAD E: Lazy-loading de recursos y relaciones ---
// Coloca aquí el nuevo endpoint avanzado
app.get('/products-advanced', async (req, res) => {
  try {
    const { include } = req.query; 
    
    const options: any = {
      limit: 10, // Paginación obligatoria (exigencia de rendimiento del taller)
      offset: 0
    };

    // Aplicamos Lazy-loading condicional
    if (include === 'true') {
      options.include = [{ model: Role, as: 'creator' }];
    }

    const products = await Product.findAll(options);
    res.json({ 
      success: true, 
      count: products.length, 
      data: products 
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});
// Conexión y Sincronización
sequelize.authenticate()
  .then(() => {
    console.log('→ Conexión a MySQL exitosa');
    return sequelize.sync({ alter: true }); 
  })
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('Error conectando a la DB:', err);
    process.exit(1);
  });
  app.post('/reports/generate', async (req, res) => {
  const { email } = req.body;
  
  // Encolamos el trabajo y respondemos de inmediato al cliente
  const job = await reportQueue.add('generateReport', { email });

  res.json({
    success: true,
    message: 'Reporte en cola de procesamiento',
    jobId: job.id
  });
});