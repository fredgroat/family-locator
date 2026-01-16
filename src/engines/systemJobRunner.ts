// src/services/systemJobRunner.ts

import { runGeofenceDetectionForLocation } from "./geofenceEngine";
import { runAlertEvaluation } from "./alertEngine";
import { runDeviceOfflineCheck } from "./deviceOfflineEngine";
import { runCleanupEngine } from "./cleanupEngine";
import { runNotificationDispatcher } from "./notificationDispatcher";
import pool from "../db";

let isRunning = false;

export function startSystemJobRunner() {
  if (isRunning) {
    console.log("⚠ System Job Runner already running");
    return;
  }

  isRunning = true;
  console.log("🚀 System Job Runner started");

  // ---------------------------------------------------------
  // Every 1 minute — device offline detection
  // ---------------------------------------------------------
  setInterval(async () => {
    try {
      await runDeviceOfflineCheck();
    } catch (err) {
      console.error("❌ Device Offline Engine error:", err);
    }
  }, 60_000);

  // ---------------------------------------------------------
  // Every 30 seconds — notification dispatcher
  // ---------------------------------------------------------
  setInterval(async () => {
    try {
      await runNotificationDispatcher();
    } catch (err) {
      console.error("❌ Notification Dispatcher error:", err);
    }
  }, 30_000);

  // ---------------------------------------------------------
  // Every 2 minutes — geofence engine
  // ---------------------------------------------------------
  // ---------------------------------------------------------
  // Every 2 minutes — geofence engine
  // ---------------------------------------------------------
  setInterval(async () => {
    try {
      const recentLocations = await pool.query(
        `
        SELECT id
        FROM location_history
        WHERE timestamp > NOW() - INTERVAL '2 minutes'
        `
      );

      for (const row of recentLocations.rows) {
        await runGeofenceDetectionForLocation(row.id);
      }
    } catch (err) {
      console.error("❌ Geofence Engine error:", err);
    }
   }, 120_000);


  // ---------------------------------------------------------
  // Every 24 hours — cleanup engine
  // ---------------------------------------------------------
  setInterval(async () => {
    try {
      await runCleanupEngine();
    } catch (err) {
      console.error("❌ Cleanup Engine error:", err);
    }
  }, 24 * 60 * 60 * 1000);

  // ---------------------------------------------------------
  // Optional: periodic alert re-evaluation
  // ---------------------------------------------------------
  setInterval(async () => {
    try {
      // You can evaluate all devices or only those with recent changes
      // For now, this is a placeholder
      console.log("🔄 Periodic alert evaluation placeholder");
    } catch (err) {
      console.error("❌ Alert evaluation error:", err);
    }
  }, 5 * 60_000);
}
