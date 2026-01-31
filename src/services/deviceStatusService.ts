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


export async function getLatestStatusForUser(userId: number) {
  const result = await pool.query(
    `SELECT ds.device_id,
            ds.last_latitude,
            ds.last_longitude,
            ds.last_battery,
            ds.is_online,
            ds.last_seen
     FROM device_status ds
     JOIN devices d ON d.id = ds.device_id
     WHERE d.user_id = $1
     ORDER BY ds.last_seen DESC`,
    [userId]
  );

  return result.rows;
}

export async function getActiveDevicesForUser(userId: number) {
  const result = await pool.query(
    `SELECT ds.device_id,
            ds.last_latitude,
            ds.last_longitude,
            ds.last_battery,
            ds.is_online,
            ds.last_seen
     FROM device_status ds
     JOIN devices d ON d.id = ds.device_id
     WHERE d.user_id = $1
       AND ds.last_seen > NOW() - INTERVAL '5 minutes'
     ORDER BY ds.last_seen DESC`,
    [userId]
  );

  return result.rows;
}

