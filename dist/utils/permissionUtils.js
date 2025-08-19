"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.canModifyFileInFolder = exports.canAccessFolder = exports.canAccessFile = void 0;
// src/utils/PermissionUtils.ts
const prismaClient_1 = __importDefault(require("../prismaClient"));
/**
 * Check if a user has access to a specific file
 * @param fileId - ID of the file
 * @param userId - ID of the user
 * @returns true if user owns the file, false otherwise
 */
const canAccessFile = async (fileId, userId) => {
    const file = await prismaClient_1.default.file.findUnique({ where: { id: fileId } });
    if (!file)
        return false;
    return file.userId === userId;
};
exports.canAccessFile = canAccessFile;
/**
 * Check if a user has access to a specific folder
 * @param folderId - ID of the folder
 * @param userId - ID of the user
 * @returns true if user owns the folder, false otherwise
 */
const canAccessFolder = async (folderId, userId) => {
    const folder = await prismaClient_1.default.folder.findUnique({ where: { id: folderId } });
    if (!folder)
        return false;
    return folder.userId === userId;
};
exports.canAccessFolder = canAccessFolder;
/**
 * Optional: Check if user can modify a file inside a folder
 * @param fileId - ID of the file
 * @param folderId - ID of the folder
 * @param userId - ID of the user
 */
const canModifyFileInFolder = async (fileId, folderId, userId) => {
    const file = await prismaClient_1.default.file.findUnique({ where: { id: fileId } });
    if (!file || file.folderId !== folderId)
        return false;
    return file.userId === userId;
};
exports.canModifyFileInFolder = canModifyFileInFolder;
//# sourceMappingURL=permissionUtils.js.map