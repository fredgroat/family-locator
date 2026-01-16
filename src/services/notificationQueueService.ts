// src/services/notificationQueueService.ts
import pool from "../db";

// ---------------------------------------------------------
// CREATE QUEUED NOTIFICATION
// ---------------------------------------------------------
export async function createQueuedNotification(
  userId: number,
  deviceId: number | null,
  triggerId: number | null,
  eventId: number | null,
  message: string
) {
  const result = await pool.query(
    `INSERT INTO notification_queue (
        user_id,
        device_id,
        trigger_id,
        event_id,
        message
     )
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, deviceId, triggerId, eventId, message]
  );

  return result.rows[0];
}

// ---------------------------------------------------------
// GET ALL PENDING NOTIFICATIONS
// ---------------------------------------------------------
export async function getAllQueuedNotifications() {
  const result = await pool.query(
    `SELECT *
     FROM notification_queue
     ORDER BY created_at DESC`
  );

  return result.rows;
}
