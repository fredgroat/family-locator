// src/engines/alertEngine.ts

import pool from "../db";
import * as alertEventService from "../services/alertEventService";

// ---------------------------------------------------------
// MAIN ENGINE ENTRY POINT
// ---------------------------------------------------------
export async function runAlertEvaluation(deviceId: number) {
  console.log("▶ Alert Evaluation Engine running for device:", deviceId);

  // Load device status (battery, last_seen, movement, etc.)
  const status = await pool.query(
    `SELECT * FROM device_status WHERE device_id = $1`,
    [deviceId]
  );

  if (status.rows.length === 0) {
    console.log("⚠ No device_status found for device:", deviceId);
    return;
  }

  const { last_battery } = status.rows[0];

  // Run low battery check
  if (last_battery !== null) {
    await checkLowBattery(deviceId, last_battery);
  }

  // Run no movement check
  await checkNoMovement(deviceId);
}

// ---------------------------------------------------------
// LOW BATTERY CHECK (patched to use service layer)
// ---------------------------------------------------------
async function checkLowBattery(deviceId: number, battery: number) {
  if (battery > 20) return; // threshold example

  console.log("⚠ Low battery detected:", battery);

  // IMPORTANT:
  // Replace direct INSERT with unified service call
  await alertEventService.createEvent(
    /* triggerId */ 1,          // Replace with real trigger lookup if needed
    deviceId,
    null,                       // no geofence_id for battery alerts
    "low_battery",
    battery.toString()
  );
}

// ---------------------------------------------------------
// NO MOVEMENT CHECK (patched to use service layer)
// ---------------------------------------------------------
async function checkNoMovement(deviceId: number) {
  const movement = await pool.query(
    `SELECT last_movement FROM device_status WHERE device_id = $1`,
    [deviceId]
  );

  if (movement.rows.length === 0) return;

  const { last_movement } = movement.rows[0];

  if (!last_movement) return;

  console.log("⚠ No movement detected");

  // IMPORTANT:
  // Replace direct INSERT with unified service call
  await alertEventService.createEvent(
    /* triggerId */ 2,          // Replace with real trigger lookup if needed
    deviceId,
    null,
    "no_movement",
    null
  );
}
