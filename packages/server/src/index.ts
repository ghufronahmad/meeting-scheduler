import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import settingsRouter from './routes/settings';

// Inisialisasi Prisma Client
const prisma = new PrismaClient();

const app = express();
const port = process.env.PORT || 3001; 

app.use(cors({ origin: 'http://localhost:5173' }));
// Parse body JSON
app.use(express.json());

app.get('/api', (req, res) => {
  res.json({ message: 'Selamat datang di API Meeting Scheduler!' });
});

// Gunakan router untuk settings
app.use('/api/settings', settingsRouter);



const startServer = async () => {
  try {
    // (Opsional) Coba koneksi ke DB saat startup
    await prisma.$connect();
    console.log('Database terhubung...');
    
    app.listen(port, () => {
      console.log(`Server berjalan di http://localhost:${port}`);
    });

  } catch (error) {
    console.error('Gagal terhubung ke database', error);
    process.exit(1);
  }
};

startServer();