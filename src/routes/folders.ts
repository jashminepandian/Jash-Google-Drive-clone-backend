import { Router } from "express";
import { softDeleteFolder, listTrashFolders, restoreFolder } from "../controllers/folderController";
import { authenticateJWT } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticateJWT);

router.delete("/soft-delete/:folderId", softDeleteFolder);
router.get("/trash", listTrashFolders);
router.post("/restore/:folderId", restoreFolder);

export default router;
