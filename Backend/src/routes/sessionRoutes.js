import { Router } from "express";
import {
  getAllSessions,
  logoutUserSession,
} from "../controllers/sessionController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const sessionRouter = Router();

sessionRouter.get("/", requireAdmin, getAllSessions);
sessionRouter.post("/logout", requireAdmin, logoutUserSession);
sessionRouter.post("/:id/logout", requireAdmin, logoutUserSession);

export default sessionRouter;
