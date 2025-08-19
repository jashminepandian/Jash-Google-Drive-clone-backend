"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prismaClient_1 = __importDefault(require("../prismaClient"));
const router = (0, express_1.Router)();
router.get('/search', async (req, res) => {
    try {
        // Destructure and type query parameters
        const { q, page = '1', limit = '10', } = req.query;
        // Validate search query
        if (!q || q.trim() === '') {
            return res.status(400).json({ error: 'Search query missing or invalid' });
        }
        // Parse and sanitize pagination params
        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10)); // max 100 per page
        const offset = (pageNum - 1) * limitNum;
        // Run full-text search query with ranking, limit and offset for pagination
        const files = await prismaClient_1.default.$queryRaw `
      SELECT id, name, type, path
      FROM files
      WHERE document_with_weights @@ plainto_tsquery('english', ${q})
      ORDER BY ts_rank(document_with_weights, plainto_tsquery('english', ${q})) DESC
      LIMIT ${limitNum} OFFSET ${offset};
    `;
        // Get total count for pagination metadata
        const countResult = await prismaClient_1.default.$queryRaw `
      SELECT COUNT(*) FROM files
      WHERE document_with_weights @@ plainto_tsquery('english', ${q});
    `;
        const totalCount = parseInt(countResult[0]?.count || '0', 10);
        // Send response with data and pagination meta
        res.json({
            data: files,
            meta: {
                total: totalCount,
                page: pageNum,
                limit: limitNum,
                pages: Math.ceil(totalCount / limitNum),
            },
        });
    }
    catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.default = router;
//# sourceMappingURL=search.js.map