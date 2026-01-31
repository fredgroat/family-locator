// src/services/deviceHeartbeatService.ts

import pool from "../db";
import { runAlertEvaluation } from "../engines/alertEngine";

// ---------------------------------------------------------
// DEVICE HEARTBEAT
// ---------------------------------------------------------
export async function recordHeartbeat(deviceId: number, battery: number) {
  console.log("▶ Heartbeat received for device:", deviceId);

  // Update device status
  await pool.query(
    `UPDATE device_status
     SET last_seen = NOW(),
         last_battery = $2
     WHERE device_id = $1`,
    [deviceId, battery]
  );

  // Run alert evaluation (battery, offline, movement, etc.)
  await runAlertEvaluation(deviceId);
}
