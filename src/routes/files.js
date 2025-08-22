import express, { Request, Response } from "express";
import prisma from "../prismaClient";
import { authenticateJWT } from "../middlewares/auth.middleware";

const router = express.Router();

// Protect all routes
router.use(authenticateJWT);

// Upload a new file
router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, path, size, type, folderId } = req.body;
    if (!name || !path) {
      return res.status(400).json({ message: "Name and path required" });
    }

    const file = await prisma.file.create({
      data: {
        name,
        path,
        size: size || 0,
        type: type || null,
        folderId: folderId || null,
        userId: req.user!.id, // thanks to express.d.ts
      },
    });

    res.status(201).json(file);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error uploading file" });
  }
});

// Get all files for current user
router.get("/", async (req: Request, res: Response) => {
  try {
    const files = await prisma.file.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: "desc" },
    });
    res.json(files);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching files" });
  }
});

// Get single file by ID
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const file = await prisma.file.findUnique({ where: { id } });
    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }
    res.json(file);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching file" });
  }
});

// Create share link
router.post("/share", async (req: Request, res: Response) => {
  try {
    const { fileId } = req.body;
    if (!fileId) {
      return res.status(400).json({ message: "File ID required" });
    }

    const token = Math.random().toString(36).substring(2);

    const share = await prisma.shareLink.create({
      data: { token, fileId },
    });

    res.json({ message: "Share link created", token: share.token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating share link" });
  }
});

// Get shared file by token (no auth needed)
router.get("/share/:token", async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const share = await prisma.shareLink.findUnique({ where: { token } });
    if (!share) {
      return res.status(404).json({ message: "Share link not found" });
    }

    const file = await prisma.file.findUnique({ where: { id: share.fileId } });
    res.json(file);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching shared file" });
  }
});

export default router;
