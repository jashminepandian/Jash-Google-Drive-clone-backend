// src/controllers/shareController.ts
import { Router } from "express";
import { randomUUID } from "crypto";
import prisma from "../prismaClient"; // your Prisma client
import { authenticateJWT } from "../middlewares/auth.middleware";
const router = Router();
// Protect all routes
router.use(authenticateJWT);
// Create share link
router.post("/", async (req, res) => {
    try {
        const { fileId, role, expiresAt } = req.body;
        if (!fileId || !role || !expiresAt) {
            return res.status(400).json({ message: "fileId, role, and expiresAt are required" });
        }
        const file = await prisma.files.findUnique({ where: { id: fileId } });
        if (!file) {
            return res.status(404).json({ message: "File not found" });
        }
        const share = await prisma.shareLinks.create({
            data: {
                token: randomUUID(),
                fileId,
                role,
                expiresAt: new Date(expiresAt),
                userId: req.user.id,
                createdBy: req.user.id,
            },
        });
        return res.status(201).json(share);
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Error creating share link" });
    }
});
// Get shared file
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const share = await prisma.shareLinks.findUnique({
            where: { id },
            include: { files: true, users: true },
        });
        if (!share) {
            return res.status(404).json({ message: "Share link not found" });
        }
        return res.status(200).json(share);
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Error fetching share link" });
    }
});
export default router;
