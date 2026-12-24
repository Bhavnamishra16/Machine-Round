import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: 'draft-7', legacyHeaders: false }), authRoutes);
app.use('/api/users', userRoutes);
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use((req, res) => res.status(404).json({ message: `Cannot ${req.method} ${req.path}` }));
app.use((error, _req, res, _next) => {
  if (error.code === 11000) return res.status(409).json({ message: 'This email is already registered.', errors: { email: 'This email is already registered.' } });
  if (error.name === 'CastError') return res.status(404).json({ message: 'User not found.' });
  console.error(error);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

const port = Number(process.env.PORT) || 5000;
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Set JWT_SECRET to a random string of at least 32 characters in backend/.env');
  process.exit(1);
}
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/clarigo')
  .then(() => app.listen(port, () => console.log(`Clarigo API listening on http://localhost:${port}`)))
  .catch((error) => { console.error('MongoDB connection failed:', error.message); process.exit(1); });
