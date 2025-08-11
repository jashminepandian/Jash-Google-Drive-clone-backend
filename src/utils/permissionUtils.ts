import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Check if a user has the required role permission on a file.
 * @param fileId - the file's ID
 * @param userId - the user's ID
 * @param requiredRoles - array of allowed roles e.g. ["view", "edit", "owner"]
 * @returns boolean if user has required permission
 */
export async function checkFilePermission(
  fileId: string,
  userId: string,
  requiredRoles: string[]
): Promise<boolean> {
  if (!fileId || !userId) return false;

  const permission = await prisma.permissions.findFirst({
    where: {
      file_id: fileId,
      shared_with: userId,
      role: { in: requiredRoles },
    },
  });

  return !!permission;
}
