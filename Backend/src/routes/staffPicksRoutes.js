import { Router } from "express";
import {
  getStaffPicks,
  getStaffPicksConfig,
  setStaffPicks,
  addStaffPick,
  removeStaffPick,
} from "../controllers/staffpicksController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const staffPicksRouter = Router();

// Public: Get active staff picks stories with details
staffPicksRouter.get("/", getStaffPicks);

// Admin: Get current staff picks configuration and full list
staffPicksRouter.get("/config", requireAdmin, getStaffPicksConfig);

// Admin: Set full staff picks (limit and/or stories)
staffPicksRouter.post("/", requireAdmin, setStaffPicks);

// Admin: Add a single story to staff picks
staffPicksRouter.post("/story", requireAdmin, addStaffPick);

// Admin: Remove a story from staff picks
staffPicksRouter.delete("/:storyId", requireAdmin, removeStaffPick);

export default staffPicksRouter;
