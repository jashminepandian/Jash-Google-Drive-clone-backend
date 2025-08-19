"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const passport_1 = __importDefault(require("passport"));
const prisma_1 = require("./generated/prisma"); // Adjust path if needed
// Initialize Prisma Client once
const prisma = new prisma_1.PrismaClient();
// Import routes
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const protected_routes_1 = __importDefault(require("./routes/protected.routes"));
const files_1 = __importDefault(require("./routes/files"));
const folders_1 = __importDefault(require("./routes/folders"));
const search_1 = __importDefault(require("./routes/search"));
require("./config/passport"); // Passport strategies
const app = (0, express_1.default)();
// Middlewares
app.use((0, cors_1.default)({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
app.use(passport_1.default.initialize());
// Attach Prisma client to each request
app.use((req, _res, next) => {
    req.prisma = prisma;
    next();
});
// Mount routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api', protected_routes_1.default);
app.use('/api/files', files_1.default);
app.use('/api/folders', folders_1.default);
app.use('/api', search_1.default);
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
exports.default = app;
//# sourceMappingURL=app.js.map