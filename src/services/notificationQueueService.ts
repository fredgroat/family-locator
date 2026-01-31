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
  console.log("→ createQueuedNotification called with:", {
    userId,
    deviceId,
    triggerId,
    eventId,
    message
  });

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

  console.log("→ Queue insert succeeded:", result.rows[0]);

  return result.rows[0];
}
