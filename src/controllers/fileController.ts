import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getSignedUrl as s3GetSignedUrl } from '../services/storageService';
import prisma from '../prismaClient';

// Generate a share link for a file, valid for 1 day
export const shareFile = async (req: Request, res: Response) => {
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
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // expires in 1 day
      },
    });

    const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
    const shareLink = `${baseUrl}/api/files/access/${token}`;

    return res.json({ shareLink });
  } catch (error) {
    console.error('Error generating share link:', error);
    return res.status(500).json({ message: 'Error generating share link' });
  }
};

// Access a shared file using a token
export const accessSharedFile = async (req: Request, res: Response) => {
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
    console.error('Error accessing shared file:', error);
    return res.status(500).json({ message: 'Error accessing shared file' });
  }
};

// Generate a signed URL for direct file access
export const getSignedUrl = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ message: 'File ID is required' });
    }

    const file = await prisma.file.findUnique({ where: { id } });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    const signedUrl = await s3GetSignedUrl(file.storagePath, 60); // expires in 60 seconds

    return res.json({ signedUrl });
  } catch (error) {
    console.error('Error generating signed URL:', error);
    return res.status(500).json({ message: 'Error generating signed URL' });
  }
};
