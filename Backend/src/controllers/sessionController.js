import {
  getAllSessionsFromDb,
  logoutSessionByIdInDb,
} from "../models/sessionModel.js";

export const getAllSessions = async (_req, res) => {
  try {
    const sessions = await getAllSessionsFromDb();
    return res.status(200).json({ sessions });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch sessions",
      error: error.message,
    });
  }
};

export const logoutUserSession = async (req, res) => {
  try {
    const sessionId = Number(req.params.id || req.body?.sessionId);
    if (!sessionId) {
      return res.status(400).json({ message: "Valid sessionId is required" });
    }

    const session = await logoutSessionByIdInDb(sessionId);
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    return res.status(200).json({
      message: "User session logged out successfully",
      session,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to log out user session",
      error: error.message,
    });
  }
};
