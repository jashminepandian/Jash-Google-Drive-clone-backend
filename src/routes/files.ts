import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getSignedUrl as s3GetSignedUrl } from '../services/storageService';
import prisma from '../prismaClient';

const router = Router();

/**
 * @route POST /api/files/share/:id
 * @desc Generate a share token and link for a file (valid for 1 day)
 */
router.post('/share/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ message: 'File ID is required' });
    }

    const token = uuidv4();

    await prisma.fileShare.create({
      data: {
        fileId: id,
        token,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
    const shareLink = `${baseUrl}/api/files/access/${token}`;

    return res.status(201).json({ shareLink });
  } catch (error) {
    console.error('Error generating share link:', error instanceof Error ? error.message : error);
    return res.status(500).json({ message: 'Error generating share link' });
  }
});

/**
 * @route GET /api/files/access/:token
 * @desc Validate token and return the shared file metadata/info
 */
router.get('/access/:token', async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    if (!token) {
      return res.status(400).json({ message: 'Token is required' });
    }

    const share = await prisma.fileShare.findUnique({ where: { token } });

    if (!share || share.expiresAt < new Date()) {
      return res.status(404).json({ message: 'Share link expired or invalid' });
    }

    const file = await prisma.file.findUnique({ where: { id: share.fileId } });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    return res.json(file);
  } catch (error) {
    console.error('Error accessing shared file:', error instanceof Error ? error.message : error);
    return res.status(500).json({ message: 'Error accessing shared file' });
  }
});

/**
 * @route GET /api/files/signed-url/:id
 * @desc Get a signed URL for direct download from storage service (e.g., AWS S3)
 */
router.get('/signed-url/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ message: 'File ID is required' });
    }

    const file = await prisma.file.findUnique({ where: { id } });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    const signedUrl = await s3GetSignedUrl(file.storagePath, 60);

    return res.json({ signedUrl });
  } catch (error) {
    console.error('Error generating signed URL:', error instanceof Error ? error.message : error);
    return res.status(500).json({ message: 'Error generating signed URL' });
  }
});

/**
 * @route GET /api/files/search
 * @desc Search files using PostgreSQL full-text search with pagination
 * Query params:
 *    q (string) - search query (required)
 *    page (number) - page number (optional, default 1)
 *    limit (number) - results per page (optional, default 10)
 */
router.get('/search', async (req: Request, res: Response) => {
  try {
    const q = (req.query.q as string) || '';
    if (!q.trim()) {
      return res.status(400).json({ message: 'Search query (q) is required' });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = (page - 1) * limit;

    // Note: Replace "File" and "content" with your actual table and searchable column names
    const results = await prisma.$queryRaw`
      SELECT *
      FROM "File"
      WHERE to_tsvector('english', "content") @@ plainto_tsquery('english', ${q})
      ORDER BY "createdAt" DESC
      LIMIT ${limit}
      OFFSET ${offset};
    `;

    // Optional: you can add total count for pagination client-side
    const totalResults = await prisma.$queryRaw`
      SELECT COUNT(*)
      FROM "File"
      WHERE to_tsvector('english', "content") @@ plainto_tsquery('english', ${q});
    `;

    return res.json({
      results,
      page,
      limit,
      total: Number(totalResults[0].count),
    });
  } catch (error) {
    console.error('Error searching files:', error instanceof Error ? error.message : error);
    return res.status(500).json({ message: 'Search failed' });
  }
});

export default router;
