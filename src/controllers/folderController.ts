// src/controllers/folderController.ts
import { Router, Request, Response } from "express";
import prisma from "../prismaClient";
import { authenticateJWT } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticateJWT);

// Create folder
router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, parent_id } = req.body;
    if (!name) return res.status(400).json({ message: "Folder name required" });

    const folder = await prisma.folder.create({
      data: {
        name,
        parent_id: parent_id || null,
        user_id: req.user!.id,
      },
    });

    res.status(201).json(folder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating folder" });
  }
});

// Get all folders for the current user
router.get("/", async (req: Request, res: Response) => {
  try {
    const folders = await prisma.folder.findMany({
      where: { user_id: req.user!.id, is_deleted: false },
      include: { other_folders: true, files: true },
    });
    res.json(folders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching folders" });
  }
});

// Soft delete a folder
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const folder = await prisma.folder.update({
      where: { id },
      data: { is_deleted: true },
    });

    res.json({ message: "Folder deleted", folder });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting folder" });
  }
});

export default router;
