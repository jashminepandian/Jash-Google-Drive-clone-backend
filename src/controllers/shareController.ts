import { Request, Response } from 'express';
import prisma from '../prismaClient';

// Create a share link
export const createShareLink = async (req: Request, res: Response) => {
  try {
    const { fileId, role } = req.body;
    const userId = req.user?.id; // coming from authenticateJWT middleware

    if (!fileId || !role) {
      return res.status(400).json({ success: false, message: 'fileId and role are required' });
    }

    const shareLink = await prisma.shareLinks.create({
      data: {
        fileId,
        userId: userId!, // non-null assertion since user is authenticated
        role,
        // Uncomment these two lines ONLY if they exist in schema.prisma
        // createdBy: userId!,
        // expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days expiry
      },
    });

    res.status(201).json({ success: true, data: shareLink });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all share links for the logged-in user
export const getShareLinks = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const links = await prisma.shareLinks.findMany({
      where: { userId: userId! },
      include: { file: true },
    });

    res.json({ success: true, data: links });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete a share link
export const deleteShareLink = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.shareLinks.delete({
      where: { id },
    });

    res.json({ success: true, message: 'Share link deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
