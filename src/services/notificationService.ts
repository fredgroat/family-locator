// src/services/notificationService.ts
import pool from "../db";

// ---------------------------------------------------------
// CREATE NOTIFICATION (Inbox Entry)
// ---------------------------------------------------------
export async function createNotification(
  userId: number | null,
  deviceId: string | null,
  message: string,
  isRead: boolean = false
) {
  const result = await pool.query(
    `INSERT INTO notifications (
        user_id,
        device_id,
        message,
        is_read
     )
     VALUES ($1, $2, $3, $4)
     RETURNING id, user_id, device_id, message, is_read, created_at`,
    [userId, deviceId, message, isRead]
  );

  return result.rows[0];
}

// ---------------------------------------------------------
// GET ALL NOTIFICATIONS (Admin / Debug)
// ---------------------------------------------------------
export async function getAllNotifications() {
  const result = await pool.query(
    `SELECT id, user_id, device_id, message, is_read, created_at
     FROM notifications
     ORDER BY created_at DESC`
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET NOTIFICATIONS FOR A DEVICE (Inbox)
// ---------------------------------------------------------
export async function getNotificationsForDevice(deviceId: string) {
  const result = await pool.query(
    `SELECT id, user_id, device_id, message, is_read, created_at
     FROM notifications
     WHERE device_id = $1
     ORDER BY created_at DESC`,
    [deviceId]
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET SINGLE NOTIFICATION
// ---------------------------------------------------------
export async function getNotificationById(id: number) {
  const result = await pool.query(
    `SELECT id, user_id, device_id, message, is_read, created_at
     FROM notifications
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// MARK NOTIFICATION AS READ
// ---------------------------------------------------------
export async function markNotificationRead(id: number) {
  const result = await pool.query(
    `UPDATE notifications
     SET is_read = true
     WHERE id = $1
     RETURNING id, user_id, device_id, message, is_read, created_at`,
    [id]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// UPDATE NOTIFICATION (General)
// ---------------------------------------------------------
export async function updateNotification(
  id: number,
  userId: number | null,
  deviceId: string | null,
  message: string | null,
  isRead: boolean | null
) {
  const result = await pool.query(
    `UPDATE notifications
     SET user_id = COALESCE($1, user_id),
         device_id = COALESCE($2, device_id),
         message = COALESCE($3, message),
         is_read = COALESCE($4, is_read)
     WHERE id = $5
     RETURNING id, user_id, device_id, message, is_read, created_at`,
    [userId, deviceId, message, isRead, id]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// DELETE NOTIFICATION
// ---------------------------------------------------------
export async function deleteNotification(id: number) {
  const result = await pool.query(
    `DELETE FROM notifications
     WHERE id = $1
     RETURNING id, user_id, device_id, message, is_read, created_at`,
    [id]
  );

  return result.rows[0] ?? null;
}
