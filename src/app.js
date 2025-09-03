import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import cors from 'cors';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import { PrismaClient } from './generated/prisma'; // Adjust path if needed
// Initialize Prisma Client once
const prisma = new PrismaClient();
// Import routes
import authRoutes from './routes/auth.routes';
import protectedRoutes from './routes/protected.routes';
import fileRoutes from './routes/files';
import folderRoutes from './routes/folders';
import searchRoutes from './routes/search';
import './config/passport'; // Passport strategies
const app = express();
// Middlewares
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());
// Attach Prisma client to each request
app.use((req, _res, next) => {
    req.prisma = prisma;
    next();
});
// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api', protectedRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api', searchRoutes);
// Test route
app.get('/api/permissions', async (req, res) => {
    try {
        const permissions = await req.prisma.permissions.findMany();
        res.json(permissions);
    }
    catch (error) {
        console.error('Failed to fetch permissions:', error);
        res.status(500).json({ error: 'Database fetch failed' });
    }
});
// Root test route
app.get('/', (_req, res) => {
    res.send('Server is up and running!');
});
// Global error handler
app.use((err, _req, res, _next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
});
export default app;
