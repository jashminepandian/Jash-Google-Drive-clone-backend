import { Router } from "express";
import { authenticateJWT } from "../middlewares/auth.middleware"; // Use named import, fix if auth.middleware.ts exports named
import {
  uploadFile,
  getFiles,
  getFileById,
  deleteFile,
  updateFile,
} from "../controllers/fileController";

const router = Router();

router.post("/upload", authenticateJWT, uploadFile);
router.get("/", authenticateJWT, getFiles);
router.get("/:id", authenticateJWT, getFileById);
router.put("/:id", authenticateJWT, updateFile);
router.delete("/:id", authenticateJWT, deleteFile);

export default router;
