import pool from "../db";

// ---------------------------------------------------------
// Haversine distance (meters)
// ---------------------------------------------------------
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // meters
  const toRad = (v: number) => (v * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ---------------------------------------------------------
// Determine previous inside/outside state
// ---------------------------------------------------------
async function wasPreviouslyInside(deviceId: number, geofenceId: number): Promise<boolean> {
  const result = await pool.query(
    `SELECT event_type
     FROM geofence_events
     WHERE device_id = $1 AND geofence_id = $2
     ORDER BY created_at DESC
     LIMIT 1`,
    [deviceId, geofenceId]
  );

  if (result.rows.length === 0) return false;
  return result.rows[0].event_type === "enter";
}

// ---------------------------------------------------------
// Insert geofence event
// ---------------------------------------------------------
async function insertGeofenceEvent(
  deviceId: number,
  geofenceId: number,
  eventType: "enter" | "exit"
) {
  const result = await pool.query(
    `INSERT INTO geofence_events (device_id, geofence_id, event_type)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [deviceId, geofenceId, eventType]
  );

  return result.rows[0];
}

// ---------------------------------------------------------
// Evaluate alert triggers for this event
// ---------------------------------------------------------
async function evaluateTriggers(
  userId: number,
  deviceId: number,
  geofenceId: number,
  eventType: "enter" | "exit",
  geofenceEventId: number
) {
  const triggerType =
    eventType === "enter" ? "geofence_enter" : "geofence_exit";

  const triggers = await pool.query(
    `SELECT *
     FROM alert_triggers
     WHERE user_id = $1
       AND device_id = $2
       AND geofence_id = $3
       AND trigger_type = $4
       AND is_active = true`,
    [userId, deviceId, geofenceId, triggerType]
  );

  for (const trigger of triggers.rows) {
    // Insert alert event
    const alertEvent = await pool.query(
      `INSERT INTO alert_events (trigger_id, device_id, geofence_id, event_type, event_value)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        trigger.id,
        deviceId,
        geofenceId,
        triggerType,
        `Device ${deviceId} ${eventType} geofence ${geofenceId}`
      ]
    );

    // Queue notification
    await pool.query(
      `INSERT INTO notification_queue (user_id, device_id, trigger_id, event_id, message)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        userId,
        deviceId,
        trigger.id,
        alertEvent.rows[0].id,
        `Device ${deviceId} ${eventType} geofence ${geofenceId}`
      ]
    );
  }
}

// ---------------------------------------------------------
// MAIN ENGINE
// ---------------------------------------------------------
export async function runGeofenceDetectionForLocation(locationId: number) {
  console.log("▶ Geofence engine running for location:", locationId);

  // Load the location
  const locResult = await pool.query(
    `SELECT lh.*, d.user_id
     FROM location_history lh
     JOIN devices d ON lh.device_id = d.id
     WHERE lh.id = $1`,
    [locationId]
  );

  if (locResult.rows.length === 0) {
    console.log("⚠ No location found for ID:", locationId);
    return;
  }

  const location = locResult.rows[0];
  const { device_id, user_id, latitude, longitude } = location;

  // Load geofences for this user
  const geofences = await pool.query(
    `SELECT *
     FROM geofences
     WHERE user_id = $1`,
    [user_id]
  );

  for (const gf of geofences.rows) {
    const distance = haversineDistance(
      latitude,
      longitude,
      gf.latitude,
      gf.longitude
    );

    const insideNow = distance <= gf.radius_meters;
    const wasInside = await wasPreviouslyInside(device_id, gf.id);

    if (!wasInside && insideNow) {
      console.log(`→ ENTER detected for geofence ${gf.id}`);
      const event = await insertGeofenceEvent(device_id, gf.id, "enter");
      await evaluateTriggers(user_id, device_id, gf.id, "enter", event.id);
    }

    if (wasInside && !insideNow) {
      console.log(`→ EXIT detected for geofence ${gf.id}`);
      const event = await insertGeofenceEvent(device_id, gf.id, "exit");
      await evaluateTriggers(user_id, device_id, gf.id, "exit", event.id);
    }
  }
}
