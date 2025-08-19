"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteFile = exports.updateFile = exports.getFileById = exports.getFiles = exports.uploadFile = void 0;
const prismaClient_1 = __importDefault(require("../prismaClient"));
// Upload file
const uploadFile = async (req, res) => {
    try {
        const { name, path, size } = req.body;
        if (!name || !path) {
            return res.status(400).json({ message: 'Name and path are required' });
        }
        const file = await prismaClient_1.default.file.create({
            data: {
                name,
                path,
                size: size || 0,
                user_id: req.user?.id, // Assuming user ID is stored in req.user
            },
        });
        res.json(file);
    }
    catch (error) {
        console.error('Error uploading file:', error);
        res.status(500).json({ message: 'Error uploading file' });
    }
};
exports.uploadFile = uploadFile;
// Get all files for a user
const getFiles = async (req, res) => {
    try {
        const files = await prismaClient_1.default.file.findMany({
            where: { user_id: req.user?.id },
        });
        res.json(files);
    }
    catch (error) {
        console.error('Error fetching files:', error);
        res.status(500).json({ message: 'Error fetching files' });
    }
};
exports.getFiles = getFiles;
// Get file by ID
const getFileById = async (req, res) => {
    try {
        const file = await prismaClient_1.default.file.findUnique({
            where: { id: req.params.id },
        });
        if (!file)
            return res.status(404).json({ message: 'File not found' });
        res.json(file);
    }
    catch (error) {
        console.error('Error fetching file:', error);
        res.status(500).json({ message: 'Error fetching file' });
    }
};
exports.getFileById = getFileById;
// Update file
const updateFile = async (req, res) => {
    try {
        const file = await prismaClient_1.default.file.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json(file);
    }
    catch (error) {
        console.error('Error updating file:', error);
        res.status(500).json({ message: 'Error updating file' });
    }
};
exports.updateFile = updateFile;
// Delete file
const deleteFile = async (req, res) => {
    try {
        await prismaClient_1.default.file.delete({
            where: { id: req.params.id },
        });
        res.json({ message: 'File deleted successfully' });
    }
    catch (error) {
        console.error('Error deleting file:', error);
        res.status(500).json({ message: 'Error deleting file' });
    }
};
exports.deleteFile = deleteFile;
//# sourceMappingURL=fileController.js.map