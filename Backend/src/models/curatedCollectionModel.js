import { pool } from "../config/db.js";

/**
 * Initialize curated collection tables if they do not exist.
 * Stores curated series IDs in order of curation.
 */
export const createCuratedCollectionsTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS curated_collections (
        id SERIAL PRIMARY KEY,
        series_id INT NOT NULL REFERENCES series(id) ON DELETE CASCADE,
        display_order INT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(series_id)
      );
    `);
    console.log("Curated collections table is ready");
  } catch (error) {
    console.error("Error creating curated_collections table:", error);
    throw error;
  }
};

/**
 * Set/replace the curated collection of series IDs.
 * Replaces the existing curated collection with the provided series IDs in order.
 * @param {Array<number>} seriesIds
 * @returns {Promise<Array<number>>} Saved series IDs in order
 */
export const setCuratedSeriesInDb = async (seriesIds) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Clear existing curated series
    await client.query("DELETE FROM curated_collections");

    if (Array.isArray(seriesIds) && seriesIds.length > 0) {
      // Validate that the series IDs exist and are not deleted
      const checkRes = await client.query(
        "SELECT id FROM series WHERE id = ANY($1::int[]) AND is_deleted = FALSE",
        [seriesIds]
      );
      const validIdSet = new Set(checkRes.rows.map((r) => r.id));

      // Filter to only valid IDs and eliminate duplicates while preserving order
      const orderedValidIds = [];
      const seen = new Set();
      for (const id of seriesIds) {
        const numId = parseInt(id, 10);
        if (!isNaN(numId) && validIdSet.has(numId) && !seen.has(numId)) {
          seen.add(numId);
          orderedValidIds.push(numId);
        }
      }

      // Insert them with display_order
      for (let i = 0; i < orderedValidIds.length; i++) {
        await client.query(
          `INSERT INTO curated_collections (series_id, display_order)
           VALUES ($1, $2)
           ON CONFLICT (series_id) DO UPDATE SET display_order = EXCLUDED.display_order`,
          [orderedValidIds[i], i + 1]
        );
      }

      await client.query("COMMIT");
      return orderedValidIds;
    }

    await client.query("COMMIT");
    return [];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Fetch full details of all series currently in curated collection with their stories, author info, and stats.
 * @returns {Promise<Array<Object>>} List of detailed series objects in display order
 */
export const getCuratedCollectionFromDb = async () => {
  const query = `
    SELECT 
      s.id,
      s.author_id,
      s.title,
      s.description,
      s.cover_pic,
      s.genre,
      s.created_at,
      s.updated_at,
      cc.display_order,
      u.name AS author_name,
      u.email AS author_email,
      u.profile_pic AS author_profile_pic,
      COUNT(st.id)::INT AS stories_count,
      COALESCE(
        JSON_AGG(
          JSON_BUILD_OBJECT(
            'id', st.id,
            'author_id', st.author_id,
            'title', st.title,
            'description', st.description,
            'cover_pic', st.cover_pic,
            'genre', st.genre,
            'read_time', st.read_time,
            'status', st.status,
            'series_id', st.series_id,
            'created_at', st.created_at,
            'updated_at', st.updated_at,
            'likes_count', COALESCE(l.likes_count, 0),
            'comments_count', COALESCE(c.comments_count, 0),
            'reads_count', COALESCE(r.reads_count, 0)
          ) ORDER BY st.created_at ASC
        ) FILTER (WHERE st.id IS NOT NULL),
        '[]'
      ) AS stories
    FROM curated_collections cc
    JOIN series s ON cc.series_id = s.id AND s.is_deleted = FALSE
    JOIN users u ON s.author_id = u.id
    LEFT JOIN stories st ON s.id = st.series_id AND st.is_deleted = FALSE AND st.is_blocked = FALSE
    LEFT JOIN (
      SELECT story_id, COUNT(*)::INT AS likes_count FROM story_likes GROUP BY story_id
    ) l ON st.id = l.story_id
    LEFT JOIN (
      SELECT story_id, COUNT(*)::INT AS comments_count FROM story_comments GROUP BY story_id
    ) c ON st.id = c.story_id
    LEFT JOIN (
      SELECT story_id, COUNT(*)::INT AS reads_count FROM story_reads GROUP BY story_id
    ) r ON st.id = r.story_id
    GROUP BY cc.display_order, s.id, u.id
    ORDER BY cc.display_order ASC;
  `;

  const { rows } = await pool.query(query);
  return rows;
};
