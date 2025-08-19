import { Response } from "express";
import prisma from "../prismaClient";
import { AuthRequest } from "../middlewares/authMiddleware";

// Upload a file
export const uploadFile = async (req: AuthRequest, res: Response) => {
  try {
    const { name, path, size, type, folderId } = req.body;

    if (!name || !path) return res.status(400).json({ message: "Name and path are required" });

    const file = await prisma.file.create({
      data: {
        name,
        path,
        size: size || 0,
        type: type || null,
        folderId: folderId || null,
        userId: req.user!.id,
      },
    });

    res.status(201).json(file);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error uploading file" });
  }
};

// Get all files for current user
export const getFiles = async (req: AuthRequest, res: Response) => {
  try {
    const files = await prisma.file.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: "desc" },
    });
    res.json(files);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error fetching files" });
  }
};

// Get single file by ID
export const getFileById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const file = await prisma.file.findUnique({ where: { id } });
    if (!file) return res.status(404).json({ message: "File not found" });
    res.json(file);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error fetching file" });
  }
};
