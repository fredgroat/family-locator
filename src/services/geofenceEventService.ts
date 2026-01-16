// src/services/geofenceEventService.ts
import pool from "../db";

export async function createEvent(
  geofenceId: number,
  deviceId: number,
  eventType: "enter" | "exit"
) {
  const result = await pool.query(
    `INSERT INTO geofence_events (geofence_id, device_id, event_type)
     VALUES ($1, $2, $3)
     RETURNING id, geofence_id, device_id, event_type, created_at`,
    [geofenceId, deviceId, eventType]
  );

  return result.rows[0];
}

export async function getAllEvents() {
  const result = await pool.query(
    `SELECT id, geofence_id, device_id, event_type, created_at
     FROM geofence_events
     ORDER BY created_at DESC`
  );

  return result.rows;
}

export async function getEventById(id: number) {
  const result = await pool.query(
    `SELECT id, geofence_id, device_id, event_type, created_at
     FROM geofence_events
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

export async function getEventsByGeofence(geofenceId: number) {
  const result = await pool.query(
    `SELECT id, geofence_id, device_id, event_type, created_at
     FROM geofence_events
     WHERE geofence_id = $1
     ORDER BY created_at DESC`,
    [geofenceId]
  );

  return result.rows;
}

export async function getEventsByDevice(deviceId: number) {
  const result = await pool.query(
    `SELECT id, geofence_id, device_id, event_type, created_at
     FROM geofence_events
     WHERE device_id = $1
     ORDER BY created_at DESC`,
    [deviceId]
  );

  return result.rows;
}

export async function deleteEvent(id: number) {
  const result = await pool.query(
    `DELETE FROM geofence_events
     WHERE id = $1
     RETURNING id, geofence_id, device_id, event_type, created_at`,
    [id]
  );

  return result.rows[0] ?? null;
}
