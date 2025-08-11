// src/middlewares/checkPermission.ts
import { Request, Response, NextFunction } from 'express';

// Define a type for permission entries
interface FilePermission {
  userId: string;
  role: 'view' | 'edit' | 'owner';
}

// Extend Express Request to include `user`
interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
  };
}

// Dummy function - replace with actual DB query
async function getFileWithPermissions(fileId: string): Promise<{ permissions: FilePermission[] } | null> {
  // Example mock
  return {
    permissions: [
      { userId: '123', role: 'owner' },
      { userId: '456', role: 'view' },
    ],
  };
}

export function checkPermission(requiredRole: 'view' | 'edit' | 'owner') {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    if (!req.params.id) {
      return res.status(400).json({ message: 'File ID is required' });
    }

    const userId = req.user.id;
    const fileId = req.params.id as string; // now it's safe

    const file = await getFileWithPermissions(fileId);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    const permission = file.permissions.find((p: FilePermission) => p.userId === userId);

    if (!permission) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const rolesHierarchy: Array<'view' | 'edit' | 'owner'> = ['view', 'edit', 'owner'];
    if (rolesHierarchy.indexOf(permission.role) < rolesHierarchy.indexOf(requiredRole)) {
      return res.status(403).json({ message: `Requires ${requiredRole} permission` });
    }

    next();
  };
}
