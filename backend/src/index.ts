import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import authRoutes from './routes/auth';
import employeeRoutes from './routes/employees';
import shiftRoutes from './routes/shifts';
import swapRoutes from './routes/swaps';
import leaveRoutes from './routes/leaves';
import notificationRoutes from './routes/notifications';
import complaintRoutes from './routes/complaints';
import aiRoutes from './routes/ai';

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(helmet());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/swaps', swapRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/ai', aiRoutes);

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date() }));

// 404
app.use((_req, res) => res.status(404).json({ message: 'Not found' }));

// DB + Start
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fairforce365DB';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log(`✅ MongoDB connected to ${MONGO_URI}`);
    app.listen(PORT, () => {
      console.log(`🚀 FairForce365 API running at http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

export default app;
