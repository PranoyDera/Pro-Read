import { Router } from "express";
import {
  getCurrentUser,
  getMySessions,
  googleLogin,
  login,
  logout,
  revokeSession,
  signup
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const authRouter = Router();

authRouter.post("/signup", signup);
authRouter.post("/login", login);
authRouter.post("/google", googleLogin);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, getCurrentUser);
authRouter.get("/sessions", requireAuth, getMySessions);
authRouter.post("/sessions/:id/revoke", requireAuth, revokeSession);

export default authRouter;
