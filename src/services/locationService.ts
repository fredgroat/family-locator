// src/services/locationService.ts

import pool from "../db";
import { runAlertEvaluation } from "../engines/alertEngine";
import { runGeofenceDetectionForLocation } from "../engines/geofenceEngine";

// ---------------------------------------------------------
// UPDATE DEVICE LOCATION
// ---------------------------------------------------------
export async function updateDeviceLocation(
  deviceId: number,
  lat: number,
  lng: number
) {
  console.log("▶ Updating location for device:", deviceId);

  // Save location
  await pool.query(
    `INSERT INTO location_history (device_id, lat, lng)
     VALUES ($1, $2, $3)`,
    [deviceId, lat, lng]
  );

  // Update last_movement timestamp
  await pool.query(
    `UPDATE device_status
     SET last_movement = NOW()
     WHERE device_id = $1`,
    [deviceId]
  );

  // Run alert evaluation (battery, movement, offline, etc.)
  await runAlertEvaluation(deviceId);

  // Run geofence detection
  const geofences = await pool.query(
    `SELECT id, trigger_id FROM geofences WHERE device_id = $1`,
    [deviceId]
  );

  for (const gf of geofences.rows) {
    await runGeofenceDetectionForLocation(
      gf.trigger_id,
      deviceId,
      gf.id,
      "geofence_enter",
      null
    );
  }
}
