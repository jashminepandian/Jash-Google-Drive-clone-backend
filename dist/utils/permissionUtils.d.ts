/**
 * Check if a user has access to a specific file
 * @param fileId - ID of the file
 * @param userId - ID of the user
 * @returns true if user owns the file, false otherwise
 */
export declare const canAccessFile: (fileId: string, userId: string) => Promise<boolean>;
/**
 * Check if a user has access to a specific folder
 * @param folderId - ID of the folder
 * @param userId - ID of the user
 * @returns true if user owns the folder, false otherwise
 */
export declare const canAccessFolder: (folderId: string, userId: string) => Promise<boolean>;
/**
 * Optional: Check if user can modify a file inside a folder
 * @param fileId - ID of the file
 * @param folderId - ID of the folder
 * @param userId - ID of the user
 */
export declare const canModifyFileInFolder: (fileId: string, folderId: string, userId: string) => Promise<boolean>;
//# sourceMappingURL=permissionUtils.d.ts.map