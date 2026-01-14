import pool from "../db";

// ---------------------------------------------------------
// Simulated delivery function (replace with push/SMS/email later)
// ---------------------------------------------------------
async function deliverNotification(message: string): Promise<boolean> {
  console.log("📨 Delivering notification:", message);

  // Simulate success (you can add real integrations later)
  return true;
}

// ---------------------------------------------------------
// Move delivered notification to history
// ---------------------------------------------------------
async function archiveNotification(queueEntry: any) {
  await pool.query(
    `INSERT INTO notification_history
       (user_id, device_id, trigger_id, event_id, message)
     VALUES ($1, $2, $3, $4, $5)`,
    [
      queueEntry.user_id,
      queueEntry.device_id,
      queueEntry.trigger_id,
      queueEntry.event_id,
      queueEntry.message
    ]
  );

  // Remove from queue
  await pool.query(
    `DELETE FROM notification_queue WHERE id = $1`,
    [queueEntry.id]
  );
}

// ---------------------------------------------------------
// Mark as failed (kept in queue for retry)
// ---------------------------------------------------------
async function markFailed(queueId: number) {
  await pool.query(
    `UPDATE notification_queue
     SET delivery_status = 'failed'
     WHERE id = $1`,
    [queueId]
  );
}

// ---------------------------------------------------------
// MAIN DISPATCHER ENGINE
// ---------------------------------------------------------
export async function runNotificationDispatcher() {
  console.log("▶ Notification Dispatcher running...");

  // Load pending notifications
  const pending = await pool.query(
    `SELECT *
     FROM notification_queue
     WHERE delivery_status = 'pending'
     ORDER BY created_at ASC
     LIMIT 20`
  );

  if (pending.rows.length === 0) {
    console.log("✔ No pending notifications");
    return;
  }

  for (const entry of pending.rows) {
    const success = await deliverNotification(entry.message);

    if (success) {
      console.log("✔ Delivered:", entry.message);
      await archiveNotification(entry);
    } else {
      console.log("❌ Delivery failed:", entry.message);
      await markFailed(entry.id);
    }
  }
}
