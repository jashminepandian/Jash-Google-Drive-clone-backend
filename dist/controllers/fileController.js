"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFileById = exports.getFiles = exports.uploadFile = void 0;
const prismaClient_1 = __importDefault(require("../prismaClient"));
// Upload a file
const uploadFile = async (req, res) => {
    try {
        const { name, path, size, type, folderId } = req.body;
        if (!name || !path)
            return res.status(400).json({ message: "Name and path are required" });
        const file = await prismaClient_1.default.file.create({
            data: {
                name,
                path,
                size: size || 0,
                type: type || null,
                folderId: folderId || null,
                userId: req.user.id,
            },
        });
        res.status(201).json(file);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error uploading file" });
    }
};
exports.uploadFile = uploadFile;
// Get all files for current user
const getFiles = async (req, res) => {
    try {
        const files = await prismaClient_1.default.file.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: "desc" },
        });
        res.json(files);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error fetching files" });
    }
};
exports.getFiles = getFiles;
// Get single file by ID
const getFileById = async (req, res) => {
    try {
        const { id } = req.params;
        const file = await prismaClient_1.default.file.findUnique({ where: { id } });
        if (!file)
            return res.status(404).json({ message: "File not found" });
        res.json(file);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error fetching file" });
    }
};
exports.getFileById = getFileById;
//# sourceMappingURL=fileController.js.map