import { getUserActivityByUserIdFromDb } from "../models/userActivityModel.js";

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80";

const mapActivityToBook = (row) => {
  const totalPages = Math.max(0, Number(row.total_pages) || 0);
  const pagesRead = Math.max(0, Number(row.pages_read) || 0);
  const pagesRemaining = Math.max(0, totalPages - pagesRead);

  return {
    id: row.story_id,
    activityId: row.id,
    title: row.story_title || "Untitled Story",
    author: row.author_name || "Unknown Author",
    cover: row.story_cover || FALLBACK_COVER,
    genre: row.story_genre || "General",
    progress: Math.min(100, Math.max(0, Number(row.progress_percentage) || 0)),
    pagesRead,
    totalPages,
    pagesRemaining,
    isCompleted: Boolean(row.is_completed),
    lastReadAt: row.last_read_at,
  };
};

export const getMyLibrary = async (req, res) => {
  try {
    const userId = req.user.userId;
    const sort = String(req.query.sort || "recent").toLowerCase();

    const activities = await getUserActivityByUserIdFromDb(userId);
    const mapped = activities.map(mapActivityToBook);

    if (sort === "title") {
      mapped.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "author") {
      mapped.sort((a, b) => a.author.localeCompare(b.author));
    }

    const inProgress = mapped.filter((item) => !item.isCompleted);
    const completedBooks = mapped.filter((item) => item.isCompleted);

    return res.status(200).json({
      primaryReading: inProgress[0] || null,
      secondaryReadings: inProgress.slice(1, 3),
      activeSessionsCount: inProgress.length,
      completedBooks,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch library",
      error: error.message,
    });
  }
};
