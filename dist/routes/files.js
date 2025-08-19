"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const prismaClient_1 = __importDefault(require("../prismaClient"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = express_1.default.Router();
// Protect all routes
router.use(auth_middleware_1.authenticateJWT);
// Upload a new file
router.post("/", async (req, res) => {
    try {
        const { name, path, size, type, folderId } = req.body;
        if (!name || !path) {
            return res.status(400).json({ message: "Name and path required" });
        }
        const file = await prismaClient_1.default.file.create({
            data: {
                name,
                path,
                size: size || 0,
                type: type || null,
                folderId: folderId || null,
                userId: req.user.id, // thanks to express.d.ts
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
        const files = await prismaClient_1.default.file.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: "desc" },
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
        const file = await prismaClient_1.default.file.findUnique({ where: { id } });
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
        const { fileId } = req.body;
        if (!fileId) {
            return res.status(400).json({ message: "File ID required" });
        }
        const token = Math.random().toString(36).substring(2);
        const share = await prismaClient_1.default.shareLink.create({
            data: { token, fileId },
        });
        res.json({ message: "Share link created", token: share.token });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error creating share link" });
    }
});
// Get shared file by token (no auth needed)
router.get("/share/:token", async (req, res) => {
    try {
        const { token } = req.params;
        const share = await prismaClient_1.default.shareLink.findUnique({ where: { token } });
        if (!share) {
            return res.status(404).json({ message: "Share link not found" });
        }
        const file = await prismaClient_1.default.file.findUnique({ where: { id: share.fileId } });
        res.json(file);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching shared file" });
    }
});
exports.default = router;
//# sourceMappingURL=files.js.map