import {
  getUserActivityByUserIdFromDb,
  getUserActivityStatsFromDb,
  upsertUserActivityInDb,
} from "../models/userActivityModel.js";

export const recordUserActivity = async (req, res) => {
  try {
    const userId = req.user.userId;
    const {
      storyId,
      progressPercentage = 0,
      pagesRead = 0,
      totalPages = 0,
      readingTimeSeconds = 0,
      isCompleted = false,
    } = req.body;

    if (!storyId) {
      return res.status(400).json({ message: "storyId is required" });
    }

    const activity = await upsertUserActivityInDb({
      userId,
      storyId: Number(storyId),
      progressPercentage: Number(progressPercentage) || 0,
      pagesRead: Number(pagesRead) || 0,
      totalPages: Number(totalPages) || 0,
      readingTimeSeconds: Number(readingTimeSeconds) || 0,
      isCompleted: Boolean(isCompleted),
    });

    return res.status(200).json({
      message: "Activity recorded",
      activity,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to record user activity",
      error: error.message,
    });
  }
};

export const getMyActivity = async (req, res) => {
  try {
    const userId = req.user.userId;
    const [activities, stats] = await Promise.all([
      getUserActivityByUserIdFromDb(userId),
      getUserActivityStatsFromDb(userId),
    ]);

    return res.status(200).json({
      activities,
      stats,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch user activity",
      error: error.message,
    });
  }
};
