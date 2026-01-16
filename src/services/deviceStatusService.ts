// src/services/deviceStatusService.ts
import pool from "../db";

export async function upsertDeviceStatus(
  deviceId: number,
  lastLatitude: number | null,
  lastLongitude: number | null,
  lastBattery: number | null,
  isOnline: boolean | null
) {
  const result = await pool.query(
    `INSERT INTO device_status (
        device_id, last_latitude, last_longitude, last_battery, is_online
     )
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (device_id)
     DO UPDATE SET
       last_latitude = COALESCE($2, device_status.last_latitude),
       last_longitude = COALESCE($3, device_status.last_longitude),
       last_battery = COALESCE($4, device_status.last_battery),
       is_online = COALESCE($5, device_status.is_online),
       last_seen = NOW()
     RETURNING *`,
    [deviceId, lastLatitude, lastLongitude, lastBattery, isOnline]
  );

  return result.rows[0];
}

export async function getDeviceStatus(deviceId: number) {
  const result = await pool.query(
    `SELECT * FROM device_status WHERE device_id = $1`,
    [deviceId]
  );

  return result.rows[0] ?? null;
}
