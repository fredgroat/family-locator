// src/services/deviceSettingsService.ts
import pool from "../db";

export async function createSettings(
  deviceId: number,
  locationIntervalSeconds: number | null,
  geofenceAlertsEnabled: boolean | null,
  lowBatteryThreshold: number | null,
  privacyMode: boolean | null
) {
  const result = await pool.query(
    `INSERT INTO device_settings (
        device_id,
        location_interval_seconds,
        geofence_alerts_enabled,
        low_battery_threshold,
        privacy_mode
     )
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      deviceId,
      locationIntervalSeconds,
      geofenceAlertsEnabled,
      lowBatteryThreshold,
      privacyMode
    ]
  );

  return result.rows[0];
}

export async function getAllSettings() {
  const result = await pool.query(
    `SELECT * FROM device_settings ORDER BY created_at DESC`
  );

  return result.rows;
}

export async function getSettingsForDevice(deviceId: number) {
  const result = await pool.query(
    `SELECT * FROM device_settings WHERE device_id = $1`,
    [deviceId]
  );

  return result.rows[0] ?? null;
}

export async function updateSettings(
  deviceId: number,
  locationIntervalSeconds: number | null,
  geofenceAlertsEnabled: boolean | null,
  lowBatteryThreshold: number | null,
  privacyMode: boolean | null
) {
  const result = await pool.query(
    `UPDATE device_settings
     SET
       location_interval_seconds = COALESCE($1, location_interval_seconds),
       geofence_alerts_enabled = COALESCE($2, geofence_alerts_enabled),
       low_battery_threshold = COALESCE($3, low_battery_threshold),
       privacy_mode = COALESCE($4, privacy_mode)
     WHERE device_id = $5
     RETURNING *`,
    [
      locationIntervalSeconds,
      geofenceAlertsEnabled,
      lowBatteryThreshold,
      privacyMode,
      deviceId
    ]
  );

  return result.rows[0] ?? null;
}

export async function deleteSettings(deviceId: number) {
  const result = await pool.query(
    `DELETE FROM device_settings
     WHERE device_id = $1
     RETURNING *`,
    [deviceId]
  );

  return result.rows[0] ?? null;
}

