import { Router } from "express";
import {
  createChallenge,
  deleteChallenge,
  getChallengeById,
  getChallenges,
  joinChallenge,
  leaveChallenge,
  updateChallenge,
  updateChallengeProgress,
} from "../controllers/challengeController.js";
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
} from "../middleware/authMiddleware.js";

const challengeRouter = Router();

// Public / User routes
challengeRouter.get("/", optionalAuth, getChallenges);
challengeRouter.get("/:id", optionalAuth, getChallengeById);
challengeRouter.post("/:id/join", requireAuth, joinChallenge);
challengeRouter.delete("/:id/leave", requireAuth, leaveChallenge);
challengeRouter.patch("/:id/progress", requireAuth, updateChallengeProgress);

// Admin routes
challengeRouter.post("/", requireAdmin, createChallenge);
challengeRouter.put("/:id", requireAdmin, updateChallenge);
challengeRouter.delete("/:id", requireAdmin, deleteChallenge);

export default challengeRouter;
