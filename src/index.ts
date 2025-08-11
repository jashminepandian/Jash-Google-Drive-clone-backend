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
import fileRoutes from './routes/files';  // ✅ correct if files.ts exports default
import folderRoutes from './routes/folders';
import searchRoutes from './routes/search'; // <-- Added search routes import

import './config/passport'; // Initialize passport strategies

// Debug logs to verify imports
console.log('authRoutes:', authRoutes);
console.log('protectedRoutes:', protectedRoutes);
console.log('fileRoutes:', fileRoutes);
console.log('typeof fileRoutes:', typeof fileRoutes);
console.log('folderRoutes:', folderRoutes);
console.log('searchRoutes:', searchRoutes); // <-- Log searchRoutes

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
app.use('/api', searchRoutes);  // <-- Mounted search routes here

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

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log('🔐 Auth routes mounted at /api/auth');
  console.log('📂 File routes mounted at /api/files');
  console.log('📁 Folder routes mounted at /api/folders');
  console.log('🔍 Search routes mounted at /api/search');
});

app.get('/', (req, res) => {
  res.send('Server is up and running!');
});

export default app;
