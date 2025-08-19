"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prismaClient_1 = __importDefault(require("../prismaClient"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticateJWT);
// Create share link
router.post("/", async (req, res) => {
    try {
        const { fileId, role, expiresAt } = req.body;
        if (!fileId || !role || !expiresAt) {
            return res.status(400).json({ message: "fileId, role, and expiresAt are required" });
        }
        const share = await prismaClient_1.default.shareLinks.create({
            data: {
                fileId,
                role,
                expiresAt: new Date(expiresAt),
                userId: req.user.id,
                createdBy: req.user.id,
            },
        });
        res.status(201).json(share);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error creating share link" });
    }
});
// Get shared file
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const share = await prismaClient_1.default.shareLinks.findUnique({
            where: { id },
            include: { file: true },
        });
        if (!share)
            return res.status(404).json({ message: "Share link not found" });
        res.json(share);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching share link" });
    }
});
exports.default = router;
//# sourceMappingURL=shareController.js.map