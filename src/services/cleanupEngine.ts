// src/services/cleanupEngine.ts

import pool from "../db";

const DAYS_LOCATION_HISTORY = 30;
const DAYS_HEARTBEATS = 7;
const DAYS_ALERT_EVENTS = 90;
const DAYS_NOTIFICATION_HISTORY = 30;
const DAYS_GEOFENCE_EVENTS = 30;

export async function runCleanupEngine() {
  console.log("🧹 Cleanup Engine running...");

  try {
    // ---------------------------------------------------------
    // 1. Trim old location history
    // ---------------------------------------------------------
    await pool.query(
      `
      DELETE FROM location_history
      WHERE timestamp < NOW() - INTERVAL '${DAYS_LOCATION_HISTORY} days'
      `
    );
    console.log(`✔ Trimmed location history > ${DAYS_LOCATION_HISTORY} days`);

    // ---------------------------------------------------------
    // 2. Delete old heartbeat logs
    // ---------------------------------------------------------
    await pool.query(
      `
      DELETE FROM device_heartbeats
      WHERE timestamp < NOW() - INTERVAL '${DAYS_HEARTBEATS} days'
      `
    );
    console.log(`✔ Removed heartbeat logs > ${DAYS_HEARTBEATS} days`);

    // ---------------------------------------------------------
    // 3. Archive old alert events
    // ---------------------------------------------------------
    await pool.query(
      `
      INSERT INTO alert_events_archive
      SELECT * FROM alert_events
      WHERE created_at < NOW() - INTERVAL '${DAYS_ALERT_EVENTS} days'
      `
    );

    await pool.query(
      `
      DELETE FROM alert_events
      WHERE created_at < NOW() - INTERVAL '${DAYS_ALERT_EVENTS} days'
      `
    );
    console.log(`✔ Archived alert events > ${DAYS_ALERT_EVENTS} days`);

    // ---------------------------------------------------------
    // 4. Clean old notification history
    // ---------------------------------------------------------
    await pool.query(
      `
      DELETE FROM notification_history
      WHERE created_at < NOW() - INTERVAL '${DAYS_NOTIFICATION_HISTORY} days'
      `
    );
    console.log(`✔ Cleaned notification history > ${DAYS_NOTIFICATION_HISTORY} days`);

    // ---------------------------------------------------------
    // 5. Remove stale geofence events
    // ---------------------------------------------------------
    await pool.query(
      `
      DELETE FROM geofence_events
      WHERE timestamp < NOW() - INTERVAL '${DAYS_GEOFENCE_EVENTS} days'
      `
    );
    console.log(`✔ Removed geofence events > ${DAYS_GEOFENCE_EVENTS} days`);

    console.log("🧹 Cleanup Engine complete");
  } catch (err) {
    console.error("❌ Cleanup Engine error:", err);
  }
}
