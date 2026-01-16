// src/services/locationService.ts
import pool from "../db";
import { runAlertEvaluation } from "../engines/alertEngine";
import { runGeofenceDetectionForLocation } from "../engines/geofenceEngine";

export async function createLocationWithEngines(
  deviceId: number,
  latitude: number,
  longitude: number
) {
  // 1. Insert into location_history
  const result = await pool.query(
    `INSERT INTO location_history (device_id, latitude, longitude)
     VALUES ($1, $2, $3)
     RETURNING id, device_id, latitude, longitude, timestamp`,
    [deviceId, latitude, longitude]
  );

  const location = result.rows[0];

  // 2. Update device_status
  await pool.query(
    `UPDATE device_status
     SET last_latitude = $1,
         last_longitude = $2,
         last_seen = NOW()
     WHERE device_id = $3`,
    [latitude, longitude, deviceId]
  );

  // 3. Trigger alert engine
  await runAlertEvaluation(deviceId);

  // 4. Trigger geofence engine for this location
  await runGeofenceDetectionForLocation(location.id);

  return location;
}

export async function getAllLocations() {
  const result = await pool.query(
    `SELECT id, user_id, latitude, longitude, recorded_at
     FROM locations
     ORDER BY recorded_at DESC`
  );
  return result.rows;
}

export async function getLocationById(id: number) {
  const result = await pool.query(
    `SELECT id, user_id, latitude, longitude, recorded_at
     FROM locations
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
}

export async function deleteLocationById(id: number) {
  const result = await pool.query(
    `DELETE FROM locations
     WHERE id = $1
     RETURNING id`,
    [id]
  );
  return result.rows[0] ?? null;
}

export async function getLocationsForUser(userId: number) {
  const result = await pool.query(
    `SELECT id, user_id, latitude, longitude, recorded_at
     FROM locations
     WHERE user_id = $1
     ORDER BY recorded_at DESC`,
    [userId]
  );
  return result.rows;
}

export async function getLatestLocationForUser(userId: number) {
  const result = await pool.query(
    `SELECT id, user_id, latitude, longitude, recorded_at
     FROM locations
     WHERE user_id = $1
     ORDER BY recorded_at DESC
     LIMIT 1`,
    [userId]
  );
  return result.rows[0] ?? null;
}

export async function getLocationHistoryForUser(userId: number) {
  const result = await pool.query(
    `SELECT id, user_id, latitude, longitude, recorded_at
     FROM locations
     WHERE user_id = $1
     ORDER BY recorded_at DESC`,
    [userId]
  );
  return result.rows;
}
