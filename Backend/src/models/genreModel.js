import { pool } from "../config/db.js";

/**
 * Initialize genres table if it does not exist.
 */
export const createGenresTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS genres (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        slug VARCHAR(120) NOT NULL UNIQUE,
        description TEXT,
        cover_pic TEXT,
        stories_count INT NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      ALTER TABLE genres ADD COLUMN IF NOT EXISTS cover_pic TEXT;
      ALTER TABLE genres ADD COLUMN IF NOT EXISTS stories_count INT NOT NULL DEFAULT 0;

      UPDATE genres g
      SET stories_count = (
        SELECT COUNT(*)::INT
        FROM stories s
        WHERE s.is_deleted = FALSE
          AND s.status = 'published'
          AND LOWER(TRIM(s.genre)) = LOWER(TRIM(g.name))
      );
    `);
    console.log("Genres table is ready");
  } catch (error) {
    console.error("Error creating genres table:", error);
    throw error;
  }
};

export const getAllGenresFromDb = async () => {
  const result = await pool.query(
    "SELECT * FROM genres ORDER BY name ASC"
  );
  return result.rows;
};

export const getGenreByIdFromDb = async (id) => {
  const result = await pool.query(
    "SELECT * FROM genres WHERE id = $1 LIMIT 1",
    [id]
  );
  return result.rows[0] || null;
};

export const createGenreInDb = async ({
  name,
  slug,
  description = null,
  coverPic = null,
  isActive = true,
}) => {
  const result = await pool.query(
    `
      INSERT INTO genres (name, slug, description, cover_pic, is_active, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      RETURNING *
    `,
    [name, slug, description, coverPic, isActive]
  );
  return result.rows[0];
};

export const updateGenreInDb = async (
  id,
  { name, slug, description, coverPic, isActive }
) => {
  const result = await pool.query(
    `
      UPDATE genres
      SET
        name = COALESCE($2, name),
        slug = COALESCE($3, slug),
        description = COALESCE($4, description),
        cover_pic = COALESCE($5, cover_pic),
        is_active = COALESCE($6, is_active),
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `,
    [
      id,
      name ?? null,
      slug ?? null,
      description ?? null,
      coverPic ?? null,
      isActive ?? null,
    ]
  );
  return result.rows[0] || null;
};

export const deleteGenreFromDb = async (id) => {
  const result = await pool.query(
    "DELETE FROM genres WHERE id = $1 RETURNING *",
    [id]
  );
  return result.rows[0] || null;
};

export const incrementGenreStoriesCountInDb = async (genreName, delta = 1) => {
  if (!genreName) return;
  await pool.query(
    `
      UPDATE genres
      SET stories_count = GREATEST(0, stories_count + $2),
          updated_at = NOW()
      WHERE LOWER(TRIM(name)) = LOWER(TRIM($1))
    `,
    [genreName, delta]
  );
};



export const getTopGenresFromDb = async (limit = 3) => {
  const result = await pool.query(
    `
      SELECT *
      FROM genres
      WHERE is_active = TRUE
      ORDER BY stories_count DESC, name ASC
      LIMIT $1
    `,
    [limit]
  );
  return result.rows;
};
