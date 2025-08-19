"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const folderController_1 = require("../controllers/folderController");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticateJWT);
router.delete("/soft-delete/:folderId", folderController_1.softDeleteFolder);
router.get("/trash", folderController_1.listTrashFolders);
router.post("/restore/:folderId", folderController_1.restoreFolder);
exports.default = router;
//# sourceMappingURL=folders.js.map