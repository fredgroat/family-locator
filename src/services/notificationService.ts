// src/services/notificationService.ts
import pool from "../db";

// ---------------------------------------------------------
// CREATE NOTIFICATION
// ---------------------------------------------------------
export async function createNotification(
  userId: number,
  message: string,
  isRead: boolean = false
) {
  const result = await pool.query(
    `INSERT INTO notifications (user_id, message, is_read)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, message, is_read, created_at`,
    [userId, message, isRead]
  );

  return result.rows[0];
}

// ---------------------------------------------------------
// GET ALL NOTIFICATIONS
// ---------------------------------------------------------
export async function getAllNotifications() {
  const result = await pool.query(
    `SELECT id, user_id, message, is_read, created_at
     FROM notifications
     ORDER BY created_at DESC`
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET SINGLE NOTIFICATION
// ---------------------------------------------------------
export async function getNotificationById(id: number) {
  const result = await pool.query(
    `SELECT id, user_id, message, is_read, created_at
     FROM notifications
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// UPDATE NOTIFICATION
// ---------------------------------------------------------
export async function updateNotification(
  id: number,
  userId: number | null,
  message: string | null,
  isRead: boolean | null
) {
  const result = await pool.query(
    `UPDATE notifications
     SET user_id = COALESCE($1, user_id),
         message = COALESCE($2, message),
         is_read = COALESCE($3, is_read)
     WHERE id = $4
     RETURNING id, user_id, message, is_read, created_at`,
    [userId, message, isRead, id]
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
     RETURNING id, user_id, message, is_read, created_at`,
    [id]
  );

  return result.rows[0] ?? null;
}
