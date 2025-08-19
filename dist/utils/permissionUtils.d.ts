/**
 * Check if a user has the required role permission on a file.
 * @param fileId - the file's ID
 * @param userId - the user's ID
 * @param requiredRoles - array of allowed roles e.g. ["view", "edit", "owner"]
 * @returns boolean if user has required permission
 */
export declare function checkFilePermission(fileId: string, userId: string, requiredRoles: string[]): Promise<boolean>;
//# sourceMappingURL=permissionUtils.d.ts.map