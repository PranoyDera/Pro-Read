import { pool } from "../config/db.js";

/**
 * Initialize staff_picks table and configuration table if they do not exist.
 * Stores staff-picked story IDs along with order, badge, note/summary, editor name, and display limit.
 */
export const createStaffPicksTable = async () => {
  try {
    await pool.query(`
      -- Staff Picks Config Table (stores global settings like display limit)
      CREATE TABLE IF NOT EXISTS staff_picks_config (
        id INT PRIMARY KEY DEFAULT 1,
        story_limit INT NOT NULL DEFAULT 3,
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        CONSTRAINT single_row_staff_picks CHECK (id = 1)
      );

      -- Seed default configuration row if not present
      INSERT INTO staff_picks_config (id, story_limit)
      VALUES (1, 3)
      ON CONFLICT (id) DO NOTHING;

      -- Staff Picks Stories Table (stores individual stories selected for staff picks)
      CREATE TABLE IF NOT EXISTS staff_picks (
        id SERIAL PRIMARY KEY,
        story_id INT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
        display_order INT DEFAULT 0,
        badge VARCHAR(100) DEFAULT 'Editor''s Choice',
        summary TEXT,
        editor VARCHAR(150),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(story_id)
      );
    `);
    console.log("Staff picks tables are ready");
  } catch (error) {
    console.error("Error creating staff_picks tables:", error);
    throw error;
  }
};

/**
 * Get current staff picks configuration (limit)
 */
export const getStaffPicksConfigFromDb = async () => {
  const result = await pool.query(
    "SELECT story_limit, updated_at FROM staff_picks_config WHERE id = 1"
  );
  if (result.rows.length === 0) {
    return { story_limit: 3 };
  }
  return result.rows[0];
};

/**
 * Update staff picks configuration (limit)
 */
export const updateStaffPicksConfigInDb = async (limit) => {
  const result = await pool.query(
    `INSERT INTO staff_picks_config (id, story_limit, updated_at)
     VALUES (1, $1, NOW())
     ON CONFLICT (id) DO UPDATE SET story_limit = EXCLUDED.story_limit, updated_at = NOW()
     RETURNING story_limit, updated_at`,
    [limit]
  );
  return result.rows[0];
};

/**
 * Replace/set all staff pick stories in order.
 * @param {Array<number|{story_id: number, badge?: string, summary?: string, editor?: string}>} items
 */
export const setStaffPicksInDb = async (items) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Clear existing staff picks
    await client.query("DELETE FROM staff_picks");

    if (Array.isArray(items) && items.length > 0) {
      // Normalize input items to objects with story_id
      const normalizedItems = items
        .map((item) => {
          if (typeof item === "number" || typeof item === "string") {
            const num = parseInt(item, 10);
            return isNaN(num) ? null : { story_id: num };
          }
          if (item && item.story_id) {
            const num = parseInt(item.story_id, 10);
            return isNaN(num) ? null : { ...item, story_id: num };
          }
          return null;
        })
        .filter(Boolean);

      const storyIds = normalizedItems.map((i) => i.story_id);

      if (storyIds.length > 0) {
        // Validate stories exist and are published & not deleted
        const checkRes = await client.query(
          `SELECT id FROM stories 
           WHERE id = ANY($1::int[]) 
             AND is_deleted = FALSE 
             AND status = 'published' 
             AND is_blocked = FALSE`,
          [storyIds]
        );
        const validIdSet = new Set(checkRes.rows.map((r) => r.id));

        const seen = new Set();
        let displayOrder = 0;

        for (const item of normalizedItems) {
          if (validIdSet.has(item.story_id) && !seen.has(item.story_id)) {
            seen.add(item.story_id);
            await client.query(
              `INSERT INTO staff_picks (story_id, display_order, badge, summary, editor, created_at, updated_at)
               VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
              [
                item.story_id,
                displayOrder++,
                item.badge || "Editor's Choice",
                item.summary || null,
                item.editor || null,
              ]
            );
          }
        }
      }
    }

    await client.query("COMMIT");
    return await getStaffPicksFromDb();
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Add a single story to staff picks
 */
export const addStaffPickToDb = async ({ story_id, badge, summary, editor }) => {
  const numId = parseInt(story_id, 10);
  if (isNaN(numId)) {
    throw new Error("Invalid story_id provided");
  }

  // Check story validity
  const storyCheck = await pool.query(
    "SELECT id FROM stories WHERE id = $1 AND is_deleted = FALSE AND status = 'published' AND is_blocked = FALSE",
    [numId]
  );
  if (storyCheck.rows.length === 0) {
    throw new Error("Story not found, not published, or is deleted");
  }

  // Get current max display_order
  const maxOrderRes = await pool.query(
    "SELECT COALESCE(MAX(display_order), -1) AS max_order FROM staff_picks"
  );
  const nextOrder = maxOrderRes.rows[0].max_order + 1;

  const result = await pool.query(
    `INSERT INTO staff_picks (story_id, display_order, badge, summary, editor, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
     ON CONFLICT (story_id) DO UPDATE SET
       badge = COALESCE(EXCLUDED.badge, staff_picks.badge),
       summary = COALESCE(EXCLUDED.summary, staff_picks.summary),
       editor = COALESCE(EXCLUDED.editor, staff_picks.editor),
       updated_at = NOW()
     RETURNING *`,
    [
      numId,
      nextOrder,
      badge || "Editor's Choice",
      summary || null,
      editor || null,
    ]
  );

  return result.rows[0];
};

/**
 * Remove a story from staff picks by story_id
 */
export const removeStaffPickFromDb = async (storyId) => {
  const numId = parseInt(storyId, 10);
  if (isNaN(numId)) {
    throw new Error("Invalid story_id");
  }

  const result = await pool.query(
    "DELETE FROM staff_picks WHERE story_id = $1 RETURNING *",
    [numId]
  );
  return result.rows[0] || null;
};

/**
 * Get all staff picked stories with rich story & author details
 * @param {number|null} limitOverride
 */
export const getStaffPicksFromDb = async (limitOverride = null) => {
  let limitQuery = "";
  const values = [];

  if (limitOverride && !isNaN(parseInt(limitOverride, 10))) {
    limitQuery = "LIMIT $1";
    values.push(parseInt(limitOverride, 10));
  }

  const query = `
    SELECT 
      sp.id AS staff_pick_id,
      sp.story_id,
      sp.display_order,
      sp.badge,
      COALESCE(sp.summary, s.description) AS summary,
      COALESCE(sp.editor, u.name) AS editor,
      sp.created_at AS picked_at,
      s.title,
      s.description AS story_description,
      s.cover_pic AS cover_image_src,
      s.cover_pic,
      s.genre,
      s.read_time,
      u.id AS author_id,
      u.name AS author_name,
      u.profile_pic AS author_avatar,
      u.profile_pic AS author_profile_pic
    FROM staff_picks sp
    JOIN stories s ON sp.story_id = s.id
    JOIN users u ON s.author_id = u.id
    WHERE s.is_deleted = FALSE 
      AND s.status = 'published' 
      AND s.is_blocked = FALSE
    ORDER BY sp.display_order ASC, sp.created_at ASC
    ${limitQuery}
  `;

  const result = await pool.query(query, values);
  return result.rows;
};
