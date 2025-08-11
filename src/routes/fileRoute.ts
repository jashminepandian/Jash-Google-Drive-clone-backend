import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware";
import {
  uploadFile,
  getFiles,
  getFileById,
  deleteFile,
  updateFile,
} from "../controllers/fileController";

const router = Router();

// Upload file
router.post("/upload", authMiddleware, uploadFile);

// Get all files
router.get("/", authMiddleware, getFiles);

// Get file by ID
router.get("/:id", authMiddleware, getFileById);

// Update file
router.put("/:id", authMiddleware, updateFile);

// Delete file
router.delete("/:id", authMiddleware, deleteFile);

export default router;
