"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkFilePermission = checkFilePermission;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
/**
 * Check if a user has the required role permission on a file.
 * @param fileId - the file's ID
 * @param userId - the user's ID
 * @param requiredRoles - array of allowed roles e.g. ["view", "edit", "owner"]
 * @returns boolean if user has required permission
 */
async function checkFilePermission(fileId, userId, requiredRoles) {
    if (!fileId || !userId)
        return false;
    const permission = await prisma.permissions.findFirst({
        where: {
            file_id: fileId,
            shared_with: userId,
            role: { in: requiredRoles },
        },
    });
    return !!permission;
}
//# sourceMappingURL=permissionUtils.js.map