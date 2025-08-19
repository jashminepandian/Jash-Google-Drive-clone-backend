"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteShareLink = exports.getShareLinks = exports.createShareLink = void 0;
const prismaClient_1 = __importDefault(require("../prismaClient"));
const crypto_1 = require("crypto");
// Create a share link
const createShareLink = async (req, res) => {
    try {
        const { fileId, role } = req.body;
        const userId = req.user?.id;
        if (!fileId || !role) {
            return res.status(400).json({ success: false, message: 'fileId and role are required' });
        }
        // Generate a secure random token
        const token = (0, crypto_1.randomBytes)(32).toString('hex');
        const shareLink = await prismaClient_1.default.shareLinks.create({
            data: {
                fileId,
                userId: userId,
                role,
                createdBy: userId,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days expiry
                token, // ✅ required field
            },
        });
        res.status(201).json({ success: true, data: shareLink });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.createShareLink = createShareLink;
// Get all share links for the logged-in user
const getShareLinks = async (req, res) => {
    try {
        const userId = req.user?.id;
        const links = await prismaClient_1.default.shareLinks.findMany({
            where: { userId: userId },
            include: { file: true },
        });
        res.json({ success: true, data: links });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getShareLinks = getShareLinks;
// Delete a share link
const deleteShareLink = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id)
            return res.status(400).json({ success: false, message: 'ID is required' });
        await prismaClient_1.default.shareLinks.delete({
            where: { id },
        });
        res.json({ success: true, message: 'Share link deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteShareLink = deleteShareLink;
//# sourceMappingURL=shareController.js.map