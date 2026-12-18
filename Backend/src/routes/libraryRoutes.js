import { Router } from "express";
import { getMyLibrary } from "../controllers/libraryController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const libraryRouter = Router();

libraryRouter.get("/", requireAuth, getMyLibrary);

export default libraryRouter;
