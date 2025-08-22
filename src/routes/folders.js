import { Router } from "express";
import { createFolder, getFolders, deleteFolder } from "../controllers/folderController";
import { authenticateJWT } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticateJWT);

router.post("/", createFolder);
router.get("/", getFolders);
router.delete("/:id", deleteFolder);

export default router;
