import { pool } from "../config/db.js";

/**
 * Initialize user_activity table if it does not exist.
 * Tracks how many stories a user has read and their reading progress per story.
 */
export const createUserActivityTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_activity (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        story_id INT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
        progress_percentage INT NOT NULL DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
        pages_read INT NOT NULL DEFAULT 0,
        total_pages INT NOT NULL DEFAULT 0,
        reading_time_seconds INT NOT NULL DEFAULT 0,
        is_completed BOOLEAN NOT NULL DEFAULT FALSE,
        last_read_at TIMESTAMPTZ DEFAULT NOW(),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, story_id)
      );

      CREATE INDEX IF NOT EXISTS idx_user_activity_user_id ON user_activity(user_id);
      CREATE INDEX IF NOT EXISTS idx_user_activity_story_id ON user_activity(story_id);
    `);
    console.log("User activity table is ready");
  } catch (error) {
    console.error("Error creating user_activity table:", error);
    throw error;
  }
};

/**
 * Insert or update a user's reading progress for a story.
 */
export const upsertUserActivityInDb = async ({
  userId,
  storyId,
  progressPercentage = 0,
  pagesRead = 0,
  totalPages = 0,
  readingTimeSeconds = 0,
  isCompleted = false,
}) => {
  const completed = isCompleted || progressPercentage >= 100;

  const result = await pool.query(
    `
      INSERT INTO user_activity (
        user_id,
        story_id,
        progress_percentage,
        pages_read,
        total_pages,
        reading_time_seconds,
        is_completed,
        last_read_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      ON CONFLICT (user_id, story_id)
      DO UPDATE SET
        progress_percentage = GREATEST(user_activity.progress_percentage, EXCLUDED.progress_percentage),
        pages_read = GREATEST(user_activity.pages_read, EXCLUDED.pages_read),
        total_pages = GREATEST(user_activity.total_pages, EXCLUDED.total_pages),
        reading_time_seconds = user_activity.reading_time_seconds + EXCLUDED.reading_time_seconds,
        is_completed = user_activity.is_completed OR EXCLUDED.is_completed,
        last_read_at = NOW(),
        updated_at = NOW()
      RETURNING *
    `,
    [
      userId,
      storyId,
      Math.min(100, Math.max(0, progressPercentage)),
      Math.max(0, pagesRead),
      Math.max(0, totalPages),
      Math.max(0, readingTimeSeconds),
      completed,
    ]
  );

  return result.rows[0];
};

/**
 * Get all reading activity entries for a user, ordered by most recently read.
 */
export const getUserActivityByUserIdFromDb = async (userId) => {
  const result = await pool.query(
    `
      SELECT
        ua.*,
        s.title AS story_title,
        s.description AS story_description,
        s.cover_pic AS story_cover,
        s.genre AS story_genre,
        u.name AS author_name
      FROM user_activity ua
      INNER JOIN stories s ON s.id = ua.story_id
      LEFT JOIN users u ON u.id = s.author_id
      WHERE ua.user_id = $1
      ORDER BY ua.last_read_at DESC
    `,
    [userId]
  );

  return result.rows;
};

/**
 * Get aggregated reading stats for a user.
 */
export const getUserActivityStatsFromDb = async (userId) => {
  const result = await pool.query(
    `
      SELECT
        COUNT(*)::INT AS total_stories_read,
        COUNT(*) FILTER (WHERE is_completed = TRUE)::INT AS completed_stories,
        COALESCE(SUM(pages_read), 0)::INT AS total_pages_read,
        COALESCE(SUM(reading_time_seconds), 0)::INT AS total_reading_time_seconds
      FROM user_activity
      WHERE user_id = $1
    `,
    [userId]
  );

  return result.rows[0];
};

/**
 * Get daily pages read over the past 7 days for the velocity chart.
 */
export const getWeeklyReadingVelocityFromDb = async (userId) => {
  const result = await pool.query(
    `
      SELECT
        EXTRACT(ISODOW FROM last_read_at)::INT AS iso_dow,
        TRIM(TO_CHAR(last_read_at, 'Day')) AS day_name,
        COALESCE(SUM(pages_read), 0)::INT AS pages_read
      FROM user_activity
      WHERE user_id = $1
        AND last_read_at >= NOW() - INTERVAL '7 days'
      GROUP BY iso_dow, day_name
      ORDER BY iso_dow ASC
    `,
    [userId]
  );

  return result.rows;
};
