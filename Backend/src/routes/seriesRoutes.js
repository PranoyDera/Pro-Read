import { Router } from "express";
import {
  addStoryToSeries,
  createSeries,
  deleteSeries,
  getAllSeries,
  getMySeries,
  getSingleSeries,
  getStorySeries,
  removeStoryFromSeries,
  updateSeries
} from "../controllers/seriesController.js";
import { optionalAuth, requireAuth, requireAuthor } from "../middleware/authMiddleware.js";
import { uploadStoryCover } from "../middleware/uploadMiddleware.js";

const seriesRouter = Router();

// Public routes
seriesRouter.get("/", getAllSeries);
seriesRouter.get("/story/:storyId", getStorySeries);

// Author protected routes (require logged-in author)
seriesRouter.get("/my-series", requireAuth, requireAuthor, getMySeries);
seriesRouter.post("/", requireAuth, requireAuthor, uploadStoryCover.single("coverPic"), createSeries);
seriesRouter.get("/:id", optionalAuth, getSingleSeries);
seriesRouter.put("/:id", requireAuth, requireAuthor, uploadStoryCover.single("coverPic"), updateSeries);
seriesRouter.delete("/:id", requireAuth, deleteSeries);

// Series stories association endpoints (Max 10 stories per series enforced)
seriesRouter.post("/:id/stories", requireAuth, requireAuthor, addStoryToSeries);
seriesRouter.delete("/:id/stories/:storyId", requireAuth, requireAuthor, removeStoryFromSeries);

export default seriesRouter;
