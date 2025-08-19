"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/controllers/folderController.ts
const express_1 = require("express");
const prismaClient_1 = __importDefault(require("../prismaClient"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticateJWT);
// Create folder
router.post("/", async (req, res) => {
    try {
        const { name, parent_id } = req.body;
        if (!name)
            return res.status(400).json({ message: "Folder name required" });
        const folder = await prismaClient_1.default.folder.create({
            data: {
                name,
                parent_id: parent_id || null,
                user_id: req.user.id,
            },
        });
        res.status(201).json(folder);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error creating folder" });
    }
});
// Get all folders for the current user
router.get("/", async (req, res) => {
    try {
        const folders = await prismaClient_1.default.folder.findMany({
            where: { user_id: req.user.id, is_deleted: false },
            include: { other_folders: true, files: true },
        });
        res.json(folders);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching folders" });
    }
});
// Soft delete a folder
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const folder = await prismaClient_1.default.folder.update({
            where: { id },
            data: { is_deleted: true },
        });
        res.json({ message: "Folder deleted", folder });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error deleting folder" });
    }
});
exports.default = router;
//# sourceMappingURL=folderController.js.map