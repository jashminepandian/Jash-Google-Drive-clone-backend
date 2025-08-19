"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const folderController_1 = require("../controllers/folderController");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticateJWT);
router.post("/", folderController_1.createFolder);
router.get("/", folderController_1.getFolders);
router.delete("/:id", folderController_1.deleteFolder);
exports.default = router;
//# sourceMappingURL=folders.js.map