import { Router } from "express";
import {
  setCuratedCollection,
  getCuratedCollection
} from "../controllers/curatedCollectionController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const curatedCollectionRouter = Router();

// Public: Get all series in curated collection with full details
curatedCollectionRouter.get("/", getCuratedCollection);

// Admin only: Set series in curated collection
curatedCollectionRouter.post("/", requireAdmin, setCuratedCollection);

export default curatedCollectionRouter;
