// src/engines/deviceOfflineEngine.ts

import pool from "../db";
import * as alertEventService from "../services/alertEventService";

// ---------------------------------------------------------
// OFFLINE ENGINE ENTRY POINT
// ---------------------------------------------------------
export async function runDeviceOfflineCheck(deviceId: number) {
  console.log("▶ Device Offline Engine running for device:", deviceId);

  const status = await pool.query(
    `SELECT last_seen FROM device_status WHERE device_id = $1`,
    [deviceId]
  );

  if (status.rows.length === 0) {
    console.log("⚠ No device_status found for device:", deviceId);
    return;
  }

  const { last_seen } = status.rows[0];

  if (!last_seen) return;

  const minutesSinceSeen =
    (Date.now() - new Date(last_seen).getTime()) / 1000 / 60;

  if (minutesSinceSeen < 10) {
    return; // device is fine
  }

  console.log("⚠ Device offline detected:", minutesSinceSeen, "minutes");

  // PATCH: Replace direct INSERT with unified service call
  await alertEventService.createEvent(
    /* triggerId */ 3,          // replace with real trigger lookup
    deviceId,
    null,
    "device_offline",
    `${minutesSinceSeen}`
  );
}
