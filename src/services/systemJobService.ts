// src/services/systemJobService.ts
import pool from "../db";
import { createNotification } from "./notificationService";
import { createHistoryEntry } from "./notificationHistoryService";

// ---------------------------------------------------------
// CREATE SYSTEM JOB (existing functionality)
// ---------------------------------------------------------
export async function createJob(jobType: string, details: string | null) {
  const result = await pool.query(
    `INSERT INTO system_jobs (job_type, details)
     VALUES ($1, $2)
     RETURNING *`,
    [jobType, details]
  );

  return result.rows[0];
}

// ---------------------------------------------------------
// PROCESS NOTIFICATION QUEUE
// ---------------------------------------------------------
export async function processNotificationQueue() {
  console.log("▶ Running notification queue processor...");

  // 1. Fetch all pending queue entries
  const pending = await pool.query(
    `SELECT *
     FROM notification_queue
     WHERE delivery_status = 'pending'
     ORDER BY created_at ASC`
  );

  if (pending.rows.length === 0) {
    console.log("▶ No pending notifications.");
    return { processed: 0 };
  }

  let processedCount = 0;

  for (const entry of pending.rows) {
    try {
      // 2. Insert into inbox (notifications table)
      await createNotification(
        entry.user_id,
        entry.device_id,
        entry.message,
        false
      );

      // 3. Insert into history
      await createHistoryEntry(
        entry.user_id,
        entry.device_id,
        entry.trigger_id,
        entry.event_id,
        entry.message
      );

      // 4. Mark queue entry as sent
      await pool.query(
        `UPDATE notification_queue
         SET delivery_status = 'sent'
         WHERE id = $1`,
        [entry.id]
      );

      processedCount++;
    } catch (err) {
      console.error("❌ Error processing queue entry:", entry.id, err);

      // Mark as failed so it doesn't block the queue
      await pool.query(
        `UPDATE notification_queue
         SET delivery_status = 'failed'
         WHERE id = $1`,
        [entry.id]
      );
    }
  }

  console.log(`▶ Queue processor finished. Processed ${processedCount} entries.`);

  return { processed: processedCount };
}
