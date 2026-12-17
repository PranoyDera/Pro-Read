import { Router } from "express";
import {
  getMyActivity,
  recordUserActivity,
} from "../controllers/userActivityController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const userActivityRouter = Router();

userActivityRouter.get("/", requireAuth, getMyActivity);
userActivityRouter.post("/", requireAuth, recordUserActivity);

export default userActivityRouter;
