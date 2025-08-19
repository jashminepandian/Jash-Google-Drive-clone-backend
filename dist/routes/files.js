"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uuid_1 = require("uuid");
const storageService_1 = require("../services/storageService");
const prismaClient_1 = __importDefault(require("../prismaClient"));
const router = (0, express_1.Router)();
/**
 * POST /api/files/share/:id
 * Generate a share link for a file
 */
router.post('/share/:id', async (req, res) => {
    try {
        const { id } = req.params;
        if (!id)
            return res.status(400).json({ message: 'File ID is required' });
        const token = (0, uuid_1.v4)();
        // Create a share link entry in the database
        await prismaClient_1.default.shareLinks.create({
            data: {
                fileId: id,
                userId: req.user?.id,
                role: 'viewer', // default role, change if needed
                createdBy: req.user?.id,
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // expires in 24h
                token // ✅ now token is actually saved
            },
        });
        const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
        const shareLink = `${baseUrl}/api/files/access/${token}`;
        return res.status(201).json({ shareLink });
    }
    catch (error) {
        console.error('Error generating share link:', error);
        return res.status(500).json({ message: 'Error generating share link' });
    }
});
/**
 * GET /api/files/access/:token
 * Access a file using a share link
 */
router.get('/access/:token', async (req, res) => {
    try {
        const { token } = req.params;
        if (!token)
            return res.status(400).json({ message: 'Token is required' });
        const share = await prismaClient_1.default.shareLinks.findUnique({ where: { token } }); // ✅ find by token
        if (!share || share.expiresAt < new Date()) {
            return res.status(404).json({ message: 'Share link expired or invalid' });
        }
        const file = await prismaClient_1.default.files.findUnique({ where: { id: share.fileId } });
        if (!file)
            return res.status(404).json({ message: 'File not found' });
        return res.json(file);
    }
    catch (error) {
        console.error('Error accessing shared file:', error);
        return res.status(500).json({ message: 'Error accessing shared file' });
    }
});
/**
 * GET /api/files/signed-url/:id
 * Generate a temporary signed URL for downloading
 */
router.get('/signed-url/:id', async (req, res) => {
    try {
        const { id } = req.params;
        if (!id)
            return res.status(400).json({ message: 'File ID is required' });
        const file = await prismaClient_1.default.files.findUnique({ where: { id } });
        if (!file)
            return res.status(404).json({ message: 'File not found' });
        const signedUrl = await (0, storageService_1.getSignedUrl)(file.path, 60);
        return res.json({ signedUrl });
    }
    catch (error) {
        console.error('Error generating signed URL:', error);
        return res.status(500).json({ message: 'Error generating signed URL' });
    }
});
/**
 * GET /api/files/search?q=term&page=1&limit=10
 * Full-text search for files
 */
router.get('/search', async (req, res) => {
    try {
        const q = req.query.q || '';
        if (!q.trim())
            return res.status(400).json({ message: 'Search query (q) is required' });
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        const results = await prismaClient_1.default.$queryRawUnsafe(`
      SELECT *
      FROM "files"
      WHERE to_tsvector('english', "name") @@ plainto_tsquery('english', $1)
      ORDER BY "created_at" DESC
      LIMIT $2 OFFSET $3
    `, q, limit, offset);
        const totalResults = await prismaClient_1.default.$queryRaw `
      SELECT COUNT(*)
      FROM "files"
      WHERE to_tsvector('english', "name") @@ plainto_tsquery('english', ${q});
    `;
        return res.json({
            results,
            page,
            limit,
            total: Number(totalResults[0]?.count ?? 0)
        });
    }
    catch (error) {
        console.error('Error searching files:', error);
        return res.status(500).json({ message: 'Search failed' });
    }
});
exports.default = router;
//# sourceMappingURL=files.js.map