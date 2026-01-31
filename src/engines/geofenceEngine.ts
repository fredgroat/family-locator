// src/engines/geofenceEngine.ts

import pool from "../db";
import * as alertEventService from "../services/alertEventService";

// ---------------------------------------------------------
// MAIN GEOFENCE ENGINE ENTRY POINT
// ---------------------------------------------------------
export async function runGeofenceDetectionForLocation(
  triggerId: number,
  deviceId: number,
  geofenceId: number,
  eventType: string,          // "geofence_enter" | "geofence_exit"
  eventValue: string | null
) {
  console.log("▶ runGeofenceDetectionForLocation called", {
    triggerId,
    deviceId,
    geofenceId,
    eventType,
    eventValue
  });

  // PATCH: Replace direct INSERT with unified service call
  const event = await alertEventService.createEvent(
    triggerId,
    deviceId,
    geofenceId,
    eventType,
    eventValue
  );

  return event;
}

// ---------------------------------------------------------
// OPTIONAL: GEOFENCE LOOKUP HELPERS (unchanged)
// ---------------------------------------------------------
export async function getGeofencesForDevice(deviceId: number) {
  const result = await pool.query(
    `SELECT * FROM geofences WHERE device_id = $1`,
    [deviceId]
  );
  return result.rows;
}
