import { Router } from "express";
import {
  createGenre,
  deleteGenre,
  getGenreById,
  getGenres,
  getTopGenres,
  updateGenre,
} from "../controllers/genreController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const genreRouter = Router();

genreRouter.get("/", getGenres);
genreRouter.get("/top", getTopGenres);
genreRouter.get("/:id", getGenreById);
genreRouter.post("/", requireAdmin, createGenre);
genreRouter.put("/:id", requireAdmin, updateGenre);
genreRouter.delete("/:id", requireAdmin, deleteGenre);

export default genreRouter;
