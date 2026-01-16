// src/services/alertEventService.ts
import pool from "../db";

// ---------------------------------------------------------
// CREATE ALERT EVENT
// ---------------------------------------------------------
export async function createEvent(
  triggerId: number,
  deviceId: number | null,
  geofenceId: number | null,
  eventType: string,
  eventValue: string | null
) {
  const result = await pool.query(
    `INSERT INTO alert_events (
        trigger_id,
        device_id,
        geofence_id,
        event_type,
        event_value
     )
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [triggerId, deviceId, geofenceId, eventType, eventValue]
  );

  return result.rows[0];
}

// ---------------------------------------------------------
// GET ALL EVENTS
// ---------------------------------------------------------
export async function getAllEvents() {
  const result = await pool.query(
    `SELECT *
     FROM alert_events
     ORDER BY created_at DESC`
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET SINGLE EVENT
// ---------------------------------------------------------
export async function getEventById(id: number) {
  const result = await pool.query(
    `SELECT *
     FROM alert_events
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// GET EVENTS FOR A TRIGGER
// ---------------------------------------------------------
export async function getEventsByTrigger(triggerId: number) {
  const result = await pool.query(
    `SELECT *
     FROM alert_events
     WHERE trigger_id = $1
     ORDER BY created_at DESC`,
    [triggerId]
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET EVENTS FOR A DEVICE
// ---------------------------------------------------------
export async function getEventsByDevice(deviceId: number) {
  const result = await pool.query(
    `SELECT *
     FROM alert_events
     WHERE device_id = $1
     ORDER BY created_at DESC`,
    [deviceId]
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET EVENTS FOR A GEOFENCE
// ---------------------------------------------------------
export async function getEventsByGeofence(geofenceId: number) {
  const result = await pool.query(
    `SELECT *
     FROM alert_events
     WHERE geofence_id = $1
     ORDER BY created_at DESC`,
    [geofenceId]
  );

  return result.rows;
}

// ---------------------------------------------------------
// DELETE EVENT
// ---------------------------------------------------------
export async function deleteEvent(id: number) {
  const result = await pool.query(
    `DELETE FROM alert_events
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0] ?? null;
}
