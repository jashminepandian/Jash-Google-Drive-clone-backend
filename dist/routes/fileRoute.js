"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware"); // Use named import, fix if auth.middleware.ts exports named
const fileController_1 = require("../controllers/fileController");
const router = (0, express_1.Router)();
router.post("/upload", auth_middleware_1.authenticateJWT, fileController_1.uploadFile);
router.get("/", auth_middleware_1.authenticateJWT, fileController_1.getFiles);
router.get("/:id", auth_middleware_1.authenticateJWT, fileController_1.getFileById);
router.put("/:id", auth_middleware_1.authenticateJWT, fileController_1.updateFile);
router.delete("/:id", auth_middleware_1.authenticateJWT, fileController_1.deleteFile);
exports.default = router;
//# sourceMappingURL=fileRoute.js.map