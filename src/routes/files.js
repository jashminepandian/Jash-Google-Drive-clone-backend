import express from "express";
import prisma from "../prismaClient";
import { authenticateJWT } from "../middlewares/auth.middleware";
const router = express.Router();
// Protect all routes
router.use(authenticateJWT);
// Upload a new file
router.post("/", async (req, res) => {
    try {
        const { name, path, size, type, folder_id } = req.body;
        if (!name || !path) {
            return res.status(400).json({ message: "Name and path required" });
        }
        const file = await prisma.files.create({
            data: {
                name,
                path,
                size: size || BigInt(0),
                type: type || null,
                folder_id: folder_id || null,
                user_id: req.user.id, // thanks to express.d.ts
            },
        });
        res.status(201).json(file);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error uploading file" });
    }
});
// Get all files for current user
router.get("/", async (req, res) => {
    try {
        const files = await prisma.files.findMany({
            where: { user_id: req.user.id },
            orderBy: { created_at: "desc" },
        });
        res.json(files);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching files" });
    }
});
// Get single file by ID
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const file = await prisma.files.findUnique({ where: { id } });
        if (!file) {
            return res.status(404).json({ message: "File not found" });
        }
        res.json(file);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching file" });
    }
});
// Create share link
router.post("/share", async (req, res) => {
    try {
        const { fileId, role = "viewer", expiresIn = 24 } = req.body;
        if (!fileId) {
            return res.status(400).json({ message: "File ID required" });
        }
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + expiresIn);
        const share = await prisma.shareLinks.create({
            data: {
                userId: req.user.id,
                fileId,
                role,
                createdBy: req.user.id,
                expiresAt,
            },
        });
        res.json({ message: "Share link created", shareId: share.id });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error creating share link" });
    }
});
// Get shared file by shareLink id
router.get("/share/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const share = await prisma.shareLinks.findUnique({
            where: { id },
            include: { file: true },
        });
        if (!share) {
            return res.status(404).json({ message: "Share link not found" });
        }
        // check expiry
        if (new Date() > share.expiresAt) {
            return res.status(410).json({ message: "Share link expired" });
        }
        res.json(share.file);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching shared file" });
    }
});
export default router;
