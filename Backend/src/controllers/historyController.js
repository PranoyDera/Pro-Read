import {
  getUserActivityByUserIdFromDb,
  getUserActivityStatsFromDb,
  getWeeklyReadingVelocityFromDb,
} from "../models/userActivityModel.js";

const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const formatDuration = (seconds = 0) => {
  const totalMinutes = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
};

const formatDateLabel = (dateValue) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Recently";
  const monthYear = date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date - startOfYear) / (24 * 60 * 60 * 1000));
  const week = Math.ceil((days + startOfYear.getDay() + 1) / 7);
  return `${monthYear} · Week ${week}`;
};

export const getReadingHistory = async (req, res) => {
  try {
    const userId = req.user.userId;

    const [activities, stats, weeklyRows] = await Promise.all([
      getUserActivityByUserIdFromDb(userId),
      getUserActivityStatsFromDb(userId),
      getWeeklyReadingVelocityFromDb(userId),
    ]);

    const history = activities.map((row) => ({
      id: row.story_id,
      activityId: row.id,
      date: formatDateLabel(row.last_read_at),
      title: row.story_title || "Untitled Story",
      author: row.author_name || "Unknown Author",
      description: row.story_description || "",
      progress: row.progress_percentage ?? 0,
      pages: row.pages_read ?? 0,
      totalPages: row.total_pages ?? 0,
      duration: formatDuration(row.reading_time_seconds),
      isCompleted: Boolean(row.is_completed),
      cover: row.story_cover || "",
      genre: row.story_genre || "General",
      lastReadAt: row.last_read_at,
    }));

    const dayMap = new Map();
    for (const row of weeklyRows) {
      dayMap.set(Number(row.iso_dow), Number(row.pages_read) || 0);
    }

    let pagesThisWeek = 0;
    let peakDay = "Wednesday";
    let maxPages = -1;

    const weeklyBars = DAY_NAMES.map((dayName, idx) => {
      const dow = idx + 1;
      const pages = dayMap.get(dow) || 0;
      pagesThisWeek += pages;
      if (pages > maxPages) {
        maxPages = pages;
        peakDay = dayName;
      }
      return { day: dayName, pages };
    });

    const barsWithRatio = weeklyBars.map((bar) => ({
      ...bar,
      active: maxPages > 0 && bar.pages === maxPages,
      ratio: maxPages > 0 ? Math.max(0.2, bar.pages / maxPages) : 0.25,
    }));

    return res.status(200).json({
      history,
      velocity: {
        pagesThisWeek,
        peakDay: maxPages > 0 ? peakDay : "No activity yet",
        bars: barsWithRatio,
      },
      achievement: {
        completedStories: stats?.completed_stories ?? 0,
        totalStoriesRead: stats?.total_stories_read ?? 0,
        totalPagesRead: stats?.total_pages_read ?? 0,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch reading history",
      error: error.message,
    });
  }
};
