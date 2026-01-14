import pool from "../db";
import { runAlertEvaluation } from "./alertEngine";

const OFFLINE_THRESHOLD_MINUTES = 10; // You can adjust this

export async function runDeviceOfflineCheck() {
  console.log("▶ Device offline engine running...");

  // 1. Find devices whose last location update is older than threshold
  const result = await pool.query(
    `
    SELECT d.id AS device_id, d.user_id, d.last_seen_at
    FROM devices d
    WHERE d.last_seen_at IS NOT NULL
      AND d.is_offline = FALSE
      AND d.last_seen_at < NOW() - INTERVAL '${OFFLINE_THRESHOLD_MINUTES} minutes'
    `
  );

  if (result.rows.length === 0) {
    console.log("✔ No devices to mark offline");
    return;
  }

  console.log(`⚠ Found ${result.rows.length} device(s) that appear offline`);

  for (const row of result.rows) {
    const { device_id, user_id, last_seen_at } = row;

    console.log(
      `→ Marking device ${device_id} offline (last seen: ${last_seen_at})`
    );

    // 2. Mark device offline
    await pool.query(
      `
      UPDATE devices
      SET is_offline = TRUE, offline_at = NOW()
      WHERE id = $1
      `,
      [device_id]
    );

    // 3. Trigger an alert for the user
    // 3. Trigger alert evaluation for this device
    await runAlertEvaluation(device_id);

  }

  console.log("✔ Device offline engine completed");
}
