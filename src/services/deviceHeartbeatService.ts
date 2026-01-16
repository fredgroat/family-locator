// src/services/deviceHeartbeatService.ts
import pool from "../db";
import { runAlertEvaluation } from "../engines/alertEngine";

export async function createHeartbeat(
  deviceId: number,
  battery: number | null,
  signalStrength: number | null
) {
  // Insert heartbeat log
  const result = await pool.query(
    `INSERT INTO device_heartbeat_log (device_id, battery, signal_strength)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [deviceId, battery, signalStrength]
  );

  const entry = result.rows[0];

  // Update device_status live snapshot
  await pool.query(
    `INSERT INTO device_status (device_id, last_battery, is_online, last_seen)
     VALUES ($1, $2, true, NOW())
     ON CONFLICT (device_id)
     DO UPDATE SET
       last_battery = COALESCE($2, device_status.last_battery),
       is_online = true,
       last_seen = NOW()`,
    [deviceId, battery]
  );

  // Run alert evaluation (low battery, no movement, etc.)
  await runAlertEvaluation(deviceId);

  return entry;
}

export async function getHeartbeatLog(deviceId: number) {
  const result = await pool.query(
    `SELECT *
     FROM device_heartbeat_log
     WHERE device_id = $1
     ORDER BY recorded_at DESC`,
    [deviceId]
  );

  return result.rows;
}
