// src/services/alertEventService.ts
import pool from "../db";
import { createQueuedNotification } from "./notificationQueueService";

console.log("alertEventService loaded");

// ---------------------------------------------------------
// Helper: Build a human-readable notification message
// ---------------------------------------------------------
function buildNotificationMessage(event: {
  event_type: string;
  event_value: string | null;
  geofence_id: number | null;
}) {
  const { event_type, event_value, geofence_id } = event;

  switch (event_type) {
    case "geofence_enter":
      return `Entered geofence ${geofence_id}`;
    case "geofence_exit":
      return `Exited geofence ${geofence_id}`;
    case "battery_low":
      return `Battery low: ${event_value}`;
    case "device_offline":
      return `Device went offline`;
    case "device_online":
      return `Device is back online`;
    default:
      return `Alert event: ${event_type}`;
  }
}

// ---------------------------------------------------------
// CREATE ALERT EVENT (now auto-queues notifications)
// ---------------------------------------------------------
export async function createEvent(
  triggerId: number,
  deviceId: number | null,
  geofenceId: number | null,
  eventType: string,
  eventValue: string | null
) {
  // 1. Insert the alert event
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

  const event = result.rows[0];

  // 2. Fetch trigger to get user_id
  const triggerResult = await pool.query(
    `SELECT user_id FROM alert_triggers WHERE id = $1`,
    [triggerId]
  );

  const userId = triggerResult.rows[0]?.user_id ?? null;

  // 3. Build a notification message
  const message = buildNotificationMessage(event);

  // 4. Queue a notification for delivery
  await createQueuedNotification(
    userId,
    event.device_id,
    event.trigger_id,
    event.id,
    message
  );

  return event;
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
