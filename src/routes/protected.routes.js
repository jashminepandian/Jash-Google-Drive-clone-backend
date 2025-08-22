import { Router, Response } from "express";
import { authenticateJWT, AuthRequest } from "../middlewares/auth.middleware";

const router = Router();

router.get("/protected", authenticateJWT, (req: AuthRequest, res: Response) => {
  res.json({
    message: "You have accessed a protected route!",
    user: req.user, // JWT payload
  });
});

export default router;
