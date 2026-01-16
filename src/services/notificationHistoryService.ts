// src/services/notificationHistoryService.ts
import pool from "../db";

// ---------------------------------------------------------
// CREATE HISTORY ENTRY
// ---------------------------------------------------------
export async function createHistoryEntry(
  userId: number,
  deviceId: number | null,
  triggerId: number | null,
  eventId: number | null,
  message: string
) {
  const result = await pool.query(
    `INSERT INTO notification_history (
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
