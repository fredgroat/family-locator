// src/engines/systemJobRunner.ts

import { runAlertEvaluation } from "./alertEngine";
import { runGeofenceDetectionForLocation } from "./geofenceEngine";
import { runCleanupEngine } from "./cleanupEngine";
import pool from "../db";

// ---------------------------------------------------------
// SYSTEM JOB RUNNER
// Runs periodic background tasks:
// - alert evaluation
// - geofence detection
// - cleanup/archive
// ---------------------------------------------------------
export async function runSystemJobs() {
  console.log("▶ System Job Runner executing...");

  // 1. Load all devices
  const devices = await pool.query(`SELECT id FROM devices`);
  const deviceIds = devices.rows.map((d) => d.id);

  for (const deviceId of deviceIds) {
    // Run alert evaluation (battery, movement, offline, etc.)
    await runAlertEvaluation(deviceId);

    // Run geofence detection for this device
    await runGeofenceChecks(deviceId);
  }

  // 3. Run cleanup engine
  await runCleanupEngine();
}

// ---------------------------------------------------------
// GEOFENCE CHECK WRAPPER
// ---------------------------------------------------------
async function runGeofenceChecks(deviceId: number) {
  const geofences = await pool.query(
    `SELECT id, trigger_id FROM geofences WHERE device_id = $1`,
    [deviceId]
  );

  for (const gf of geofences.rows) {
    // Example: geofence enter/exit detection logic
    // You may expand this as needed
    await runGeofenceDetectionForLocation(
      gf.trigger_id,
      deviceId,
      gf.id,
      "geofence_enter",
      null
    );
  }
}
