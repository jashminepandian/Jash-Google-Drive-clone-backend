"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkPermission = checkPermission;
// Dummy function - replace with actual DB query
async function getFileWithPermissions(fileId) {
    // Example mock
    return {
        permissions: [
            { userId: '123', role: 'owner' },
            { userId: '456', role: 'view' },
        ],
    };
}
function checkPermission(requiredRole) {
    return async (req, res, next) => {
        if (!req.user?.id) {
            return res.status(401).json({ message: 'User not authenticated' });
        }
        if (!req.params.id) {
            return res.status(400).json({ message: 'File ID is required' });
        }
        const userId = req.user.id;
        const fileId = req.params.id; // now it's safe
        const file = await getFileWithPermissions(fileId);
        if (!file) {
            return res.status(404).json({ message: 'File not found' });
        }
        const permission = file.permissions.find((p) => p.userId === userId);
        if (!permission) {
            return res.status(403).json({ message: 'Access denied' });
        }
        const rolesHierarchy = ['view', 'edit', 'owner'];
        if (rolesHierarchy.indexOf(permission.role) < rolesHierarchy.indexOf(requiredRole)) {
            return res.status(403).json({ message: `Requires ${requiredRole} permission` });
        }
        next();
    };
}
//# sourceMappingURL=checkPermission.js.map