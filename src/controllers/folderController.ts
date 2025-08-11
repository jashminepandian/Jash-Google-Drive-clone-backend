import { Request, Response } from 'express';

// Soft delete a folder (set is_deleted = true)
export const softDeleteFolder = async (req: Request, res: Response) => {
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
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to soft delete folder" });
  }
};

// List all folders in trash for the authenticated user
export const listTrashFolders = async (req: Request, res: Response) => {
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
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to list trash folders" });
  }
};

// Restore a soft-deleted folder (set is_deleted = false)
export const restoreFolder = async (req: Request, res: Response) => {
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
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to restore folder" });
  }
};
