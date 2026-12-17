import { pool } from "../config/db.js";

/**
 * Initialize user_sessions table if it does not exist.
 * Stores active and historical login sessions across all devices and users.
 * Setting is_active = FALSE logs the user out from that session.
 */
export const createSessionsTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token TEXT NOT NULL UNIQUE,
        device_info TEXT,
        ip_address VARCHAR(100),
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        logged_in_at TIMESTAMPTZ DEFAULT NOW(),
        logged_out_at TIMESTAMPTZ,
        last_active_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
      CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(token);
    `);
    console.log("User sessions table is ready");
  } catch (error) {
    console.error("Error creating user_sessions table:", error);
    throw error;
  }
};

export const createSessionInDb = async ({
  userId,
  token,
  deviceInfo = "Unknown",
  ipAddress = null,
}) => {
  const result = await pool.query(
    `
      INSERT INTO user_sessions (user_id, token, device_info, ip_address, is_active, logged_in_at, last_active_at)
      VALUES ($1, $2, $3, $4, TRUE, NOW(), NOW())
      RETURNING *
    `,
    [userId, token, deviceInfo, ipAddress]
  );

  return result.rows[0];
};

export const findActiveSessionByTokenFromDb = async (token) => {
  const result = await pool.query(
    `
      SELECT *
      FROM user_sessions
      WHERE token = $1 AND is_active = TRUE
      LIMIT 1
    `,
    [token]
  );

  return result.rows[0] || null;
};

export const deactivateSessionByTokenInDb = async (token) => {
  const result = await pool.query(
    `
      UPDATE user_sessions
      SET is_active = FALSE, logged_out_at = NOW(), last_active_at = NOW()
      WHERE token = $1 AND is_active = TRUE
      RETURNING *
    `,
    [token]
  );

  return result.rows[0] || null;
};

export const deactivateSessionByIdInDb = async (sessionId, userId) => {
  const result = await pool.query(
    `
      UPDATE user_sessions
      SET is_active = FALSE, logged_out_at = NOW(), last_active_at = NOW()
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `,
    [sessionId, userId]
  );

  return result.rows[0] || null;
};

export const getUserSessionsFromDb = async (userId) => {
  const result = await pool.query(
    `
      SELECT id, user_id, device_info, ip_address, is_active, logged_in_at, logged_out_at, last_active_at
      FROM user_sessions
      WHERE user_id = $1
      ORDER BY logged_in_at DESC
    `,
    [userId]
  );

  return result.rows;
};

export const getAllSessionsFromDb = async () => {
  const result = await pool.query(
    `
      SELECT
        us.id,
        us.user_id,
        u.name AS user_name,
        u.email AS user_email,
        us.device_info,
        us.ip_address,
        us.is_active,
        us.logged_in_at,
        us.logged_out_at,
        us.last_active_at
      FROM user_sessions us
      INNER JOIN users u ON u.id = us.user_id
      ORDER BY us.logged_in_at DESC
    `
  );

  return result.rows;
};

export const logoutSessionByIdInDb = async (sessionId) => {
  const result = await pool.query(
    `
      UPDATE user_sessions
      SET is_active = FALSE, logged_out_at = NOW(), last_active_at = NOW()
      WHERE id = $1
      RETURNING id, user_id, device_info, ip_address, is_active, logged_in_at, logged_out_at, last_active_at
    `,
    [sessionId]
  );

  return result.rows[0] || null;
};
