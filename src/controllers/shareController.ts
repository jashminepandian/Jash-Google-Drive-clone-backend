import { Router, Response } from "express";
import prisma from "../prismaClient";
import { authenticateJWT, AuthRequest } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticateJWT);

// Create share link
router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const { fileId, role, expiresAt } = req.body;
    if (!fileId || !role || !expiresAt) {
      return res.status(400).json({ message: "fileId, role, and expiresAt are required" });
    }

    const share = await prisma.shareLinks.create({
      data: {
        fileId,
        role,
        expiresAt: new Date(expiresAt),
        userId: req.user!.id,
        createdBy: req.user!.id,
      },
    });

    res.status(201).json(share);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating share link" });
  }
});

// Get shared file
router.get("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const share = await prisma.shareLinks.findUnique({
      where: { id },
      include: { file: true },
    });

    if (!share) return res.status(404).json({ message: "Share link not found" });

    res.json(share);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching share link" });
  }
});

export default router;
