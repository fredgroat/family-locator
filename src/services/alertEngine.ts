import pool from "../db";

// ---------------------------------------------------------
// Helper: Insert alert_event + queue notification
// ---------------------------------------------------------
async function fireAlert(trigger: any, deviceId: number, eventValue: string) {
  // Insert alert event
  const alertEvent = await pool.query(
    `INSERT INTO alert_events (trigger_id, device_id, event_type, event_value)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [trigger.id, deviceId, trigger.trigger_type, eventValue]
  );

  // Queue notification
  await pool.query(
    `INSERT INTO notification_queue (user_id, device_id, trigger_id, event_id, message)
     VALUES ($1, $2, $3, $4, $5)`,
    [
      trigger.user_id,
      deviceId,
      trigger.id,
      alertEvent.rows[0].id,
      eventValue
    ]
  );
}

// ---------------------------------------------------------
// LOW BATTERY CHECK
// ---------------------------------------------------------
async function checkLowBattery(deviceId: number, battery: number) {
  const triggers = await pool.query(
    `SELECT *
     FROM alert_triggers
     WHERE device_id = $1
       AND trigger_type = 'low_battery'
       AND is_active = true`,
    [deviceId]
  );

  for (const t of triggers.rows) {
    if (battery <= t.threshold_value) {
      await fireAlert(t, deviceId, `Battery low: ${battery}%`);
    }
  }
}

// ---------------------------------------------------------
// NO MOVEMENT CHECK
// ---------------------------------------------------------
async function checkNoMovement(deviceId: number) {
  // Get last two locations
  const locs = await pool.query(
    `SELECT *
     FROM location_history
     WHERE device_id = $1
     ORDER BY timestamp DESC
     LIMIT 2`,
    [deviceId]
  );

  if (locs.rows.length < 2) return;

  const latest = locs.rows[0];
  const previous = locs.rows[1];

  const minutesSinceMovement =
    (new Date(latest.timestamp).getTime() -
      new Date(previous.timestamp).getTime()) /
    1000 /
    60;

  const triggers = await pool.query(
    `SELECT *
     FROM alert_triggers
     WHERE device_id = $1
       AND trigger_type = 'no_movement'
       AND is_active = true`,
    [deviceId]
  );

  for (const t of triggers.rows) {
    if (minutesSinceMovement >= t.threshold_value) {
      await fireAlert(
        t,
        deviceId,
        `No movement for ${Math.floor(minutesSinceMovement)} minutes`
      );
    }
  }
}

// ---------------------------------------------------------
// MAIN ENGINE ENTRY POINT
// ---------------------------------------------------------
export async function runAlertEvaluation(deviceId: number) {
  console.log("▶ Alert Evaluation Engine running for device:", deviceId);

  // Load device status (battery, last_seen)
  const status = await pool.query(
    `SELECT * FROM device_status WHERE device_id = $1`,
    [deviceId]
  );

  if (status.rows.length === 0) {
    console.log("⚠ No device_status found for device:", deviceId);
    return;
  }

  const { last_battery } = status.rows[0];

  // Run checks
  if (last_battery !== null) {
    await checkLowBattery(deviceId, last_battery);
  }

  await checkNoMovement(deviceId);
}
