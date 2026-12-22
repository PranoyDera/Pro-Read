import { pool } from "../config/db.js";

/**
 * Initialize challenges and user_challenges tables if they do not exist.
 */
export const createChallengesTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS challenges (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        slug VARCHAR(220) NOT NULL UNIQUE,
        category VARCHAR(80) NOT NULL,
        description TEXT,
        progress_total INT,
        progress_unit VARCHAR(40),
        reward_points INT NOT NULL DEFAULT 0,
        reward_badge VARCHAR(120),
        ends_at TIMESTAMPTZ,
        is_featured BOOLEAN NOT NULL DEFAULT FALSE,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        joined_count INT NOT NULL DEFAULT 0,
        created_by INT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS user_challenges (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL,
        challenge_id INT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
        progress_current INT NOT NULL DEFAULT 0,
        is_completed BOOLEAN NOT NULL DEFAULT FALSE,
        joined_at TIMESTAMPTZ DEFAULT NOW(),
        completed_at TIMESTAMPTZ,
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE (user_id, challenge_id)
      );
    `);
    console.log("Challenges tables are ready");
  } catch (error) {
    console.error("Error creating challenges tables:", error);
    throw error;
  }
};

export const getAllChallengesFromDb = async ({
  userId = null,
  activeOnly = true,
  category = null,
} = {}) => {
  const params = [];
  const conditions = [];

  if (activeOnly) {
    conditions.push(`c.is_active = TRUE`);
  }

  if (category) {
    params.push(category);
    conditions.push(`LOWER(TRIM(c.category)) = LOWER(TRIM($${params.length}))`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  if (userId) {
    params.push(userId);
    const userParamIndex = params.length;
    const result = await pool.query(
      `
        SELECT
          c.*,
          (uc.id IS NOT NULL) AS is_joined,
          COALESCE(uc.progress_current, 0) AS progress_current,
          COALESCE(uc.is_completed, FALSE) AS is_completed,
          uc.joined_at,
          uc.completed_at
        FROM challenges c
        LEFT JOIN user_challenges uc
          ON uc.challenge_id = c.id AND uc.user_id = $${userParamIndex}
        ${whereClause}
        ORDER BY c.is_featured DESC, c.created_at DESC
      `,
      params
    );
    return result.rows;
  }

  const result = await pool.query(
    `
      SELECT
        c.*,
        FALSE AS is_joined,
        0 AS progress_current,
        FALSE AS is_completed
      FROM challenges c
      ${whereClause}
      ORDER BY c.is_featured DESC, c.created_at DESC
    `,
    params
  );
  return result.rows;
};

export const getChallengeByIdFromDb = async (id, userId = null) => {
  if (userId) {
    const result = await pool.query(
      `
        SELECT
          c.*,
          (uc.id IS NOT NULL) AS is_joined,
          COALESCE(uc.progress_current, 0) AS progress_current,
          COALESCE(uc.is_completed, FALSE) AS is_completed,
          uc.joined_at,
          uc.completed_at
        FROM challenges c
        LEFT JOIN user_challenges uc
          ON uc.challenge_id = c.id AND uc.user_id = $2
        WHERE c.id = $1
        LIMIT 1
      `,
      [id, userId]
    );
    return result.rows[0] || null;
  }

  const result = await pool.query(
    "SELECT * FROM challenges WHERE id = $1 LIMIT 1",
    [id]
  );
  return result.rows[0] || null;
};

export const createChallengeInDb = async ({
  title,
  slug,
  category,
  description = null,
  progressTotal = null,
  progressUnit = null,
  rewardPoints = 0,
  rewardBadge = null,
  endsAt = null,
  isFeatured = false,
  isActive = true,
  createdBy = null,
}) => {
  const result = await pool.query(
    `
      INSERT INTO challenges (
        title,
        slug,
        category,
        description,
        progress_total,
        progress_unit,
        reward_points,
        reward_badge,
        ends_at,
        is_featured,
        is_active,
        created_by,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW(), NOW())
      RETURNING *
    `,
    [
      title,
      slug,
      category,
      description,
      progressTotal,
      progressUnit,
      rewardPoints,
      rewardBadge,
      endsAt,
      isFeatured,
      isActive,
      createdBy,
    ]
  );
  return result.rows[0];
};

export const updateChallengeInDb = async (
  id,
  {
    title,
    slug,
    category,
    description,
    progressTotal,
    progressUnit,
    rewardPoints,
    rewardBadge,
    endsAt,
    isFeatured,
    isActive,
  }
) => {
  const result = await pool.query(
    `
      UPDATE challenges
      SET
        title = COALESCE($2, title),
        slug = COALESCE($3, slug),
        category = COALESCE($4, category),
        description = COALESCE($5, description),
        progress_total = COALESCE($6, progress_total),
        progress_unit = COALESCE($7, progress_unit),
        reward_points = COALESCE($8, reward_points),
        reward_badge = COALESCE($9, reward_badge),
        ends_at = COALESCE($10, ends_at),
        is_featured = COALESCE($11, is_featured),
        is_active = COALESCE($12, is_active),
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `,
    [
      id,
      title ?? null,
      slug ?? null,
      category ?? null,
      description ?? null,
      progressTotal ?? null,
      progressUnit ?? null,
      rewardPoints ?? null,
      rewardBadge ?? null,
      endsAt ?? null,
      isFeatured ?? null,
      isActive ?? null,
    ]
  );
  return result.rows[0] || null;
};

export const deleteChallengeFromDb = async (id) => {
  const result = await pool.query(
    "DELETE FROM challenges WHERE id = $1 RETURNING *",
    [id]
  );
  return result.rows[0] || null;
};

export const joinChallengeInDb = async (userId, challengeId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const challengeCheck = await client.query(
      "SELECT id FROM challenges WHERE id = $1 AND is_active = TRUE LIMIT 1",
      [challengeId]
    );
    if (challengeCheck.rowCount === 0) {
      await client.query("ROLLBACK");
      return { notFound: true };
    }

    const insertResult = await client.query(
      `
        INSERT INTO user_challenges (user_id, challenge_id, joined_at, updated_at)
        VALUES ($1, $2, NOW(), NOW())
        ON CONFLICT (user_id, challenge_id) DO NOTHING
        RETURNING *
      `,
      [userId, challengeId]
    );

    if (insertResult.rowCount > 0) {
      await client.query(
        `
          UPDATE challenges
          SET joined_count = joined_count + 1, updated_at = NOW()
          WHERE id = $1
        `,
        [challengeId]
      );
      await client.query("COMMIT");
      return { participation: insertResult.rows[0], alreadyJoined: false };
    }

    const existing = await client.query(
      `
        SELECT * FROM user_challenges
        WHERE user_id = $1 AND challenge_id = $2
        LIMIT 1
      `,
      [userId, challengeId]
    );
    await client.query("COMMIT");
    return { participation: existing.rows[0], alreadyJoined: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const leaveChallengeInDb = async (userId, challengeId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const deleted = await client.query(
      `
        DELETE FROM user_challenges
        WHERE user_id = $1 AND challenge_id = $2
        RETURNING *
      `,
      [userId, challengeId]
    );

    if (deleted.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query(
      `
        UPDATE challenges
        SET joined_count = GREATEST(0, joined_count - 1), updated_at = NOW()
        WHERE id = $1
      `,
      [challengeId]
    );

    await client.query("COMMIT");
    return deleted.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateChallengeProgressInDb = async (
  userId,
  challengeId,
  increment = 1
) => {
  const challengeResult = await pool.query(
    "SELECT id, progress_total FROM challenges WHERE id = $1 LIMIT 1",
    [challengeId]
  );
  if (challengeResult.rowCount === 0) {
    return { notFound: true };
  }

  const progressTotal = challengeResult.rows[0].progress_total;

  const existing = await pool.query(
    `
      SELECT * FROM user_challenges
      WHERE user_id = $1 AND challenge_id = $2
      LIMIT 1
    `,
    [userId, challengeId]
  );

  if (existing.rowCount === 0) {
    return { notJoined: true };
  }

  const current = existing.rows[0];
  const rawNext = Math.max(0, current.progress_current + increment);
  const nextProgress =
    progressTotal !== null ? Math.min(progressTotal, rawNext) : rawNext;
  const isCompleted =
    progressTotal !== null ? nextProgress >= progressTotal : current.is_completed;

  const updated = await pool.query(
    `
      UPDATE user_challenges
      SET
        progress_current = $3,
        is_completed = $4,
        completed_at = CASE
          WHEN $4 = TRUE AND completed_at IS NULL THEN NOW()
          WHEN $4 = FALSE THEN NULL
          ELSE completed_at
        END,
        updated_at = NOW()
      WHERE user_id = $1 AND challenge_id = $2
      RETURNING *
    `,
    [userId, challengeId, nextProgress, isCompleted]
  );

  return { participation: updated.rows[0] };
};
