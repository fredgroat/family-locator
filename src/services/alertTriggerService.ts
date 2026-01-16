// src/services/alertTriggerService.ts
import pool from "../db";

// ---------------------------------------------------------
// CREATE ALERT TRIGGER
// ---------------------------------------------------------
export async function createTrigger(
  userId: number,
  deviceId: number | null,
  geofenceId: number | null,
  triggerType: string,
  thresholdValue: string | null
) {
  const result = await pool.query(
    `INSERT INTO alert_triggers (
        user_id,
        device_id,
        geofence_id,
        trigger_type,
        threshold_value
     )
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, deviceId, geofenceId, triggerType, thresholdValue]
  );

  return result.rows[0];
}

// ---------------------------------------------------------
// GET ALL TRIGGERS
// ---------------------------------------------------------
export async function getAllTriggers() {
  const result = await pool.query(
    `SELECT *
     FROM alert_triggers
     ORDER BY created_at DESC`
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET TRIGGERS FOR A USER
// ---------------------------------------------------------
export async function getTriggersByUser(userId: number) {
  const result = await pool.query(
    `SELECT *
     FROM alert_triggers
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET TRIGGERS FOR A DEVICE
// ---------------------------------------------------------
export async function getTriggersByDevice(deviceId: number) {
  const result = await pool.query(
    `SELECT *
     FROM alert_triggers
     WHERE device_id = $1
     ORDER BY created_at DESC`,
    [deviceId]
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET TRIGGERS FOR A GEOFENCE
// ---------------------------------------------------------
export async function getTriggersByGeofence(geofenceId: number) {
  const result = await pool.query(
    `SELECT *
     FROM alert_triggers
     WHERE geofence_id = $1
     ORDER BY created_at DESC`,
    [geofenceId]
  );

  return result.rows;
}

// ---------------------------------------------------------
// UPDATE TRIGGER
// ---------------------------------------------------------
export async function updateTrigger(
  id: number,
  deviceId: number | null,
  geofenceId: number | null,
  triggerType: string | null,
  thresholdValue: string | null,
  isActive: boolean | null
) {
  const result = await pool.query(
    `UPDATE alert_triggers
     SET
       device_id = COALESCE($1, device_id),
       geofence_id = COALESCE($2, geofence_id),
       trigger_type = COALESCE($3, trigger_type),
       threshold_value = COALESCE($4, threshold_value),
       is_active = COALESCE($5, is_active)
     WHERE id = $6
     RETURNING *`,
    [deviceId, geofenceId, triggerType, thresholdValue, isActive, id]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// DELETE TRIGGER
// ---------------------------------------------------------
export async function deleteTrigger(id: number) {
  const result = await pool.query(
    `DELETE FROM alert_triggers
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0] ?? null;
}
