// src/services/geofenceService.ts
import pool from "../db";

export async function createGeofence(
  userId: number,
  groupId: number | null,
  name: string,
  latitude: number,
  longitude: number,
  radiusMeters: number
) {
  const result = await pool.query(
    `INSERT INTO geofences (user_id, group_id, name, latitude, longitude, radius_meters)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, user_id, group_id, name, latitude, longitude, radius_meters, created_at`,
    [userId, groupId, name, latitude, longitude, radiusMeters]
  );

  return result.rows[0];
}

export async function getAllGeofences() {
  const result = await pool.query(
    `SELECT id, user_id, group_id, name, latitude, longitude, radius_meters, created_at
     FROM geofences
     ORDER BY created_at DESC`
  );

  return result.rows;
}

export async function getGeofenceById(id: number) {
  const result = await pool.query(
    `SELECT id, user_id, group_id, name, latitude, longitude, radius_meters, created_at
     FROM geofences
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

export async function updateGeofence(
  id: number,
  userId: number | null,
  groupId: number | null,
  name: string | null,
  latitude: number | null,
  longitude: number | null,
  radiusMeters: number | null
) {
  const result = await pool.query(
    `UPDATE geofences
     SET user_id = COALESCE($1, user_id),
         group_id = COALESCE($2, group_id),
         name = COALESCE($3, name),
         latitude = COALESCE($4, latitude),
         longitude = COALESCE($5, longitude),
         radius_meters = COALESCE($6, radius_meters)
     WHERE id = $7
     RETURNING id, user_id, group_id, name, latitude, longitude, radius_meters, created_at`,
    [userId, groupId, name, latitude, longitude, radiusMeters, id]
  );

  return result.rows[0] ?? null;
}

export async function deleteGeofence(id: number) {
  const result = await pool.query(
    `DELETE FROM geofences
     WHERE id = $1
     RETURNING id, user_id, group_id, name, latitude, longitude, radius_meters, created_at`,
    [id]
  );

  return result.rows[0] ?? null;
}
