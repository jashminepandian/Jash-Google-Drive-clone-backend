// src/utils/PermissionUtils.ts
import prisma from "../prismaClient";

/**
 * Check if a user has access to a specific file
 * @param fileId - ID of the file
 * @param userId - ID of the user
 * @returns true if user owns the file, false otherwise
 */
export const canAccessFile = async (fileId: string, userId: string): Promise<boolean> => {
  const file = await prisma.file.findUnique({ where: { id: fileId } });
  if (!file) return false;
  return file.userId === userId;
};

/**
 * Check if a user has access to a specific folder
 * @param folderId - ID of the folder
 * @param userId - ID of the user
 * @returns true if user owns the folder, false otherwise
 */
export const canAccessFolder = async (folderId: string, userId: string): Promise<boolean> => {
  const folder = await prisma.folder.findUnique({ where: { id: folderId } });
  if (!folder) return false;
  return folder.userId === userId;
};

/**
 * Optional: Check if user can modify a file inside a folder
 * @param fileId - ID of the file
 * @param folderId - ID of the folder
 * @param userId - ID of the user
 */
export const canModifyFileInFolder = async (
  fileId: string,
  folderId: string,
  userId: string
): Promise<boolean> => {
  const file = await prisma.file.findUnique({ where: { id: fileId } });
  if (!file || file.folderId !== folderId) return false;
  return file.userId === userId;
};
