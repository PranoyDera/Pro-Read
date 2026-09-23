import { pool } from "../config/db.js";

export const createSeriesTables = async () => {
  try {
    // 1. Series Table: Belongs to an author (user)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS series (
        id SERIAL PRIMARY KEY,
        author_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        cover_pic TEXT,
        genre VARCHAR(100) DEFAULT 'General',
        is_deleted BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Ensure columns exist if table was already created
    await pool.query(`
      ALTER TABLE series ADD COLUMN IF NOT EXISTS genre VARCHAR(100) DEFAULT 'General';
      ALTER TABLE series ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE;
      ALTER TABLE series ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
    `);

    // Drop old junction table if it exists
    await pool.query(`DROP TABLE IF EXISTS series_stories CASCADE;`);
  } catch (error) {
    console.error("Error creating series tables:", error);
    throw error;
  }
};

// Create a new series
export const createSeriesInDb = async ({ authorId, title, description, coverPic, genre }) => {
  const query = `
    INSERT INTO series (author_id, title, description, cover_pic, genre)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, author_id, title, description, cover_pic, genre, is_deleted, created_at, updated_at
  `;
  const { rows } = await pool.query(query, [
    authorId,
    title,
    description || null,
    coverPic || null,
    genre || "General"
  ]);
  return rows[0];
};

// Update series details
export const updateSeriesInDb = async (id, authorId, { title, description, coverPic, genre }) => {
  const query = `
    UPDATE series
    SET title = COALESCE($3, title),
        description = COALESCE($4, description),
        cover_pic = COALESCE($5, cover_pic),
        genre = COALESCE($6, genre),
        updated_at = NOW()
    WHERE id = $1 AND author_id = $2 AND is_deleted = FALSE
    RETURNING id, author_id, title, description, cover_pic, genre, is_deleted, created_at, updated_at
  `;
  const { rows } = await pool.query(query, [
    id,
    authorId,
    title,
    description,
    coverPic,
    genre
  ]);
  return rows[0] || null;
};

// Soft delete a series (and unmap all associated stories)
export const deleteSeriesInDb = async (id, authorId, isAdmin = false) => {
  // Unmap stories that were in this series
  await pool.query(
    `UPDATE stories SET series_id = NULL, updated_at = NOW() WHERE series_id = $1`,
    [id]
  );
  await pool.query(
    `UPDATE drafts SET series_id = NULL, updated_at = NOW() WHERE series_id = $1`,
    [id]
  );

  let query;
  let values;

  if (isAdmin) {
    query = `
      UPDATE series
      SET is_deleted = TRUE, updated_at = NOW()
      WHERE id = $1 AND is_deleted = FALSE
      RETURNING id
    `;
    values = [id];
  } else {
    query = `
      UPDATE series
      SET is_deleted = TRUE, updated_at = NOW()
      WHERE id = $1 AND author_id = $2 AND is_deleted = FALSE
      RETURNING id
    `;
    values = [id, authorId];
  }

  const { rows } = await pool.query(query, values);
  return rows.length > 0;
};

// Get single series by ID with its directly mapped stories (and drafts if requester is author)
export const getSeriesByIdFromDb = async (id, requesterId = null) => {
  const seriesQuery = `
    SELECT s.id, s.author_id, s.title, s.description, s.cover_pic, s.genre, s.is_deleted, s.created_at, s.updated_at,
           u.name AS author_name, u.email AS author_email, u.profile_pic AS author_profile_pic,
           COUNT(st.id)::INT AS stories_count
    FROM series s
    JOIN users u ON s.author_id = u.id
    LEFT JOIN stories st ON s.id = st.series_id AND st.is_deleted = FALSE AND st.is_blocked = FALSE
    WHERE s.id = $1 AND s.is_deleted = FALSE
    GROUP BY s.id, u.id
  `;
  const { rows: seriesRows } = await pool.query(seriesQuery, [id]);
  if (seriesRows.length === 0) return null;

  const series = seriesRows[0];
  const isAuthor = requesterId && Number(requesterId) === Number(series.author_id);

  // Fetch published stories mapped directly to this series via stories.series_id
  const storiesQuery = `
    SELECT st.id, st.author_id, st.title, st.description, st.cover_pic, st.genre, st.read_time, st.status,
           st.series_id, st.created_at, st.updated_at,
           COALESCE(l.likes_count, 0)::INT AS likes_count,
           COALESCE(c.comments_count, 0)::INT AS comments_count,
           COALESCE(r.reads_count, 0)::INT AS reads_count
    FROM stories st
    LEFT JOIN (
      SELECT story_id, COUNT(*) AS likes_count FROM story_likes GROUP BY story_id
    ) l ON st.id = l.story_id
    LEFT JOIN (
      SELECT story_id, COUNT(*) AS comments_count FROM story_comments GROUP BY story_id
    ) c ON st.id = c.story_id
    LEFT JOIN (
      SELECT story_id, COUNT(*) AS reads_count FROM story_reads GROUP BY story_id
    ) r ON st.id = r.story_id
    WHERE st.series_id = $1 AND st.is_deleted = FALSE AND st.is_blocked = FALSE
    ORDER BY st.created_at ASC
  `;
  const { rows: stories } = await pool.query(storiesQuery, [id]);

  let allStories = [...stories];

  // If author is viewing, also fetch drafts mapped to this series
  if (isAuthor) {
    const draftsQuery = `
      SELECT d.id, d.author_id, d.title, d.description, d.cover_pic, d.genre, d.read_time,
             'draft' AS status, d.series_id, d.created_at, d.updated_at,
             0 AS likes_count, 0 AS comments_count, 0 AS reads_count,
             TRUE AS is_draft
      FROM drafts d
      WHERE d.series_id = $1 AND d.author_id = $2 AND d.is_deleted = FALSE
      ORDER BY d.created_at ASC
    `;
    const { rows: drafts } = await pool.query(draftsQuery, [id, series.author_id]);
    allStories = [...stories, ...drafts];
  }

  return {
    ...series,
    stories_count: allStories.length,
    stories: allStories
  };
};

// Get all published series (public or user listing or admin)
export const getAllSeriesFromDb = async ({ authorId = null, limit = 20, offset = 0, search = "", genre = "" } = {}) => {
  let whereClauses = ["s.is_deleted = FALSE"];
  const values = [];
  let paramIdx = 1;

  if (authorId) {
    whereClauses.push(`s.author_id = $${paramIdx}`);
    values.push(authorId);
    paramIdx++;
  }

  if (genre && String(genre).trim() !== "" && String(genre).toLowerCase() !== "all") {
    whereClauses.push(`s.genre = $${paramIdx}`);
    values.push(String(genre).trim());
    paramIdx++;
  }

  if (search && String(search).trim() !== "") {
    whereClauses.push(`(s.title ILIKE $${paramIdx} OR s.description ILIKE $${paramIdx} OR u.name ILIKE $${paramIdx} OR s.genre ILIKE $${paramIdx})`);
    values.push(`%${String(search).trim()}%`);
    paramIdx++;
  }

  const whereSql = `WHERE ${whereClauses.join(" AND ")}`;

  // Count total matching series
  const countQuery = `
    SELECT COUNT(DISTINCT s.id)::INT AS total
    FROM series s
    JOIN users u ON s.author_id = u.id
    ${whereSql}
  `;
  const countRes = await pool.query(countQuery, values);
  const total = countRes.rows[0]?.total || 0;

  const queryValues = [...values];
  let paginationSql = "";
  if (limit !== undefined) {
    paginationSql += ` LIMIT $${paramIdx}`;
    queryValues.push(limit);
    paramIdx++;
  }
  if (offset !== undefined) {
    paginationSql += ` OFFSET $${paramIdx}`;
    queryValues.push(offset);
    paramIdx++;
  }

  const query = `
    SELECT s.id, s.author_id, s.title, s.description, s.cover_pic, s.genre, s.created_at, s.updated_at,
           u.name AS author_name, u.email AS author_email, u.profile_pic AS author_profile_pic,
           COUNT(st.id)::INT AS stories_count
    FROM series s
    JOIN users u ON s.author_id = u.id
    LEFT JOIN stories st ON s.id = st.series_id AND st.is_deleted = FALSE AND st.is_blocked = FALSE
    ${whereSql}
    GROUP BY s.id, u.id
    ORDER BY s.updated_at DESC
    ${paginationSql}
  `;

  const { rows } = await pool.query(query, queryValues);
  return { series: rows, total };
};

// Count number of stories and drafts currently in a series
export const countStoriesInSeries = async (seriesId) => {
  const query = `
    SELECT 
      ((SELECT COUNT(*) FROM stories WHERE series_id = $1 AND is_deleted = FALSE) +
       (SELECT COUNT(*) FROM drafts WHERE series_id = $1 AND is_deleted = FALSE))::INT AS count
  `;
  const { rows } = await pool.query(query, [seriesId]);
  return rows[0]?.count || 0;
};

// Map an existing story to a series (up to 10 stories limit)
export const addStoryToSeriesInDb = async (seriesId, storyId) => {
  const currentCount = await countStoriesInSeries(seriesId);
  if (currentCount >= 10) {
    const error = new Error("A series can hold a maximum of 10 stories");
    error.statusCode = 400;
    throw error;
  }

  const query = `
    UPDATE stories
    SET series_id = $1, updated_at = NOW()
    WHERE id = $2 AND is_deleted = FALSE
    RETURNING id, author_id, title, series_id, updated_at
  `;
  const { rows } = await pool.query(query, [seriesId, storyId]);
  return rows[0] || null;
};

// Map an existing draft to a series (up to 10 stories/drafts limit)
export const addDraftToSeriesInDb = async (seriesId, draftId) => {
  const currentCount = await countStoriesInSeries(seriesId);
  if (currentCount >= 10) {
    const error = new Error("A series can hold a maximum of 10 stories");
    error.statusCode = 400;
    throw error;
  }

  const query = `
    UPDATE drafts
    SET series_id = $1, updated_at = NOW()
    WHERE id = $2 AND is_deleted = FALSE
    RETURNING id, author_id, title, series_id, updated_at
  `;
  const { rows } = await pool.query(query, [seriesId, draftId]);
  return rows[0] || null;
};

// Unmap / remove a story from its series (sets stories.series_id = NULL)
export const removeStoryFromSeriesInDb = async (storyId) => {
  const query = `
    UPDATE stories
    SET series_id = NULL, updated_at = NOW()
    WHERE id = $1 AND is_deleted = FALSE
    RETURNING id, author_id, title, series_id, updated_at
  `;
  const { rows } = await pool.query(query, [storyId]);
  return rows.length > 0;
};

// Unmap / remove a draft from its series (sets drafts.series_id = NULL)
export const removeDraftFromSeriesInDb = async (draftId) => {
  const query = `
    UPDATE drafts
    SET series_id = NULL, updated_at = NOW()
    WHERE id = $1 AND is_deleted = FALSE
    RETURNING id, author_id, title, series_id, updated_at
  `;
  const { rows } = await pool.query(query, [draftId]);
  return rows.length > 0;
};

// Get series details for a specific story
export const getStorySeriesMembership = async (storyId) => {
  const query = `
    SELECT s.id AS series_id, s.title AS series_title, s.cover_pic AS series_cover_pic, s.genre AS series_genre
    FROM stories st
    JOIN series s ON st.series_id = s.id
    WHERE st.id = $1 AND s.is_deleted = FALSE AND st.is_deleted = FALSE
  `;
  const { rows } = await pool.query(query, [storyId]);
  return rows[0] || null;
};
