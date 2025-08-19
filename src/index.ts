import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
dotenv.config();

import cors from 'cors';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import { PrismaClient } from './generated/prisma'; // Adjust if needed

// Initialize Prisma Client once
const prisma = new PrismaClient();

// Extend Express Request interface globally for TypeScript
declare global {
  namespace Express {
    interface Request {
      prisma: PrismaClient;
      user?: { id: string; email?: string }; // Adjust user type if needed
    }
  }
}

// Import your route modules
import authRoutes from './routes/auth.routes';
import protectedRoutes from './routes/protected.routes';
import fileRoutes from './routes/files';
import folderRoutes from './routes/folders';
import searchRoutes from './routes/search';

import './config/passport'; // Initialize passport strategies

// Debug logs to verify imports
console.log('authRoutes:', authRoutes);
console.log('protectedRoutes:', protectedRoutes);
console.log('fileRoutes:', fileRoutes);
console.log('typeof fileRoutes:', typeof fileRoutes);
console.log('folderRoutes:', folderRoutes);
console.log('searchRoutes:', searchRoutes);

const app = express();

// Middlewares
app.use(
  cors({ origin: process.env.FRONTEND_URL, credentials: true })
);
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

// Attach Prisma client to each request
app.use((req: Request, _res: Response, next: NextFunction) => {
  req.prisma = prisma;
  next();
});

// Mount routes
if (!fileRoutes || (typeof fileRoutes !== 'function' && typeof fileRoutes !== 'object')) {
  console.error('fileRoutes is not a valid router!');
} else {
  console.log('fileRoutes looks valid, mounting...');
}

app.use('/api/auth', authRoutes);
app.use('/api', protectedRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api', searchRoutes);

// Test route to verify Prisma DB connection
app.get('/api/permissions', async (req: Request, res: Response) => {
  try {
    const permissions = await req.prisma.permissions.findMany();
    res.json(permissions);
  } catch (error) {
    console.error('Failed to fetch permissions:', error);
    res.status(500).json({ error: 'Database fetch failed' });
  }
});

// Test route to verify server is running
app.get('/', (_req, res) => {
  res.send('Server is up and running!');
});

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

// 👉 IMPORTANT: do NOT call app.listen() in a Vercel serverless function
// Simply export the Express app
export default app;
