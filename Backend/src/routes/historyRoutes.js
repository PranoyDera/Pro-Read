import { Router } from "express";
import { getReadingHistory } from "../controllers/historyController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const historyRouter = Router();

historyRouter.get("/", requireAuth, getReadingHistory);

export default historyRouter;
