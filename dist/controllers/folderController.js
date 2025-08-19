"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.restoreFolder = exports.listTrashFolders = exports.softDeleteFolder = void 0;
// Soft delete a folder (set is_deleted = true)
const softDeleteFolder = async (req, res) => {
    const { folderId } = req.params;
    const userId = req.user?.id;
    if (!folderId || !userId) {
        return res.status(400).json({ error: "Folder ID and user authentication required" });
    }
    try {
        await req.prisma.folders.update({
            where: { id: folderId },
            data: { is_deleted: true },
        });
        res.json({ message: "Folder moved to trash (soft deleted)" });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to soft delete folder" });
    }
};
exports.softDeleteFolder = softDeleteFolder;
// List all folders in trash for the authenticated user
const listTrashFolders = async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
    }
    try {
        const trashedFolders = await req.prisma.folders.findMany({
            where: {
                user_id: userId,
                is_deleted: true,
            },
        });
        res.json(trashedFolders);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to list trash folders" });
    }
};
exports.listTrashFolders = listTrashFolders;
// Restore a soft-deleted folder (set is_deleted = false)
const restoreFolder = async (req, res) => {
    const { folderId } = req.params;
    const userId = req.user?.id;
    if (!folderId || !userId) {
        return res.status(400).json({ error: "Folder ID and user authentication required" });
    }
    try {
        await req.prisma.folders.update({
            where: { id: folderId },
            data: { is_deleted: false },
        });
        res.json({ message: "Folder restored from trash" });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to restore folder" });
    }
};
exports.restoreFolder = restoreFolder;
//# sourceMappingURL=folderController.js.map