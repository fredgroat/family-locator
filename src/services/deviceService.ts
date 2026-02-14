// src/services/deviceService.ts
import pool from "../db";

export async function createDevice(
  userId: number,
  deviceToken: string,
  platform: string
) {
  const result = await pool.query(
    `INSERT INTO devices (user_id, device_token, platform)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, device_token, platform, created_at`,
    [userId, deviceToken, platform]
  );

  return result.rows[0];
}

export async function getAllDevices() {
  const result = await pool.query(
    `SELECT id, user_id, device_token, platform, created_at
     FROM devices
     ORDER BY created_at DESC`
  );

  return result.rows;
}

export async function getDeviceById(id: number) {
  const result = await pool.query(
    `SELECT id, user_id, device_token, platform, created_at
     FROM devices
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

export async function deleteDevice(id: number) {
  const result = await pool.query(
    `DELETE FROM devices WHERE id = $1 RETURNING id`,
    [id]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// ⭐ NEW — REGISTER DEVICE (Browser / External Token)
// ---------------------------------------------------------
export async function registerDevice(deviceToken: string) {
  // 1. Check if device already exists
  const existing = await pool.query(
    `SELECT id, user_id FROM devices WHERE device_token = $1`,
    [deviceToken]
  );

  if (existing.rows.length > 0) {
    return existing.rows[0]; // { id, user_id }
  }

  // 2. Create a new user with no display name yet
  const newUser = await pool.query(
    `INSERT INTO users DEFAULT VALUES RETURNING id`,
    []
  );

  const userId = newUser.rows[0].id;

  // 3. Create new device linked to that user
  const result = await pool.query(
    `INSERT INTO devices (user_id, device_token, platform, is_active)
     VALUES ($1, $2, 'browser', true)
     RETURNING id, user_id`,
    [userId, deviceToken]
  );

  return result.rows[0]; // { id, user_id }
}

