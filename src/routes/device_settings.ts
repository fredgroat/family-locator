import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// ---------------------------------------------------------
// CREATE DEVICE SETTINGS
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /device-settings hit");

  const {
    device_id,
    location_interval_seconds,
    geofence_alerts_enabled,
    low_battery_threshold,
    privacy_mode
  } = req.body;

  if (!device_id) {
    return res.status(400).json({ error: "device_id is required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO device_settings (
          device_id,
          location_interval_seconds,
          geofence_alerts_enabled,
          low_battery_threshold,
          privacy_mode
       )
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        device_id,
        location_interval_seconds ?? null,
        geofence_alerts_enabled ?? null,
        low_battery_threshold ?? null,
        privacy_mode ?? null
      ]
    );

    res.status(201).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET ALL SETTINGS
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT * FROM device_settings ORDER BY created_at DESC`
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET SETTINGS FOR A DEVICE
// ---------------------------------------------------------
router.get("/device/:device_id", async (req: Request, res: Response) => {
  const device_id = req.params.device_id;

  try {
    const result = await pool.query(
      `SELECT * FROM device_settings WHERE device_id = $1`,
      [device_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Settings not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// UPDATE SETTINGS
// ---------------------------------------------------------
router.put("/:device_id", async (req: Request, res: Response) => {
  const device_id = req.params.device_id;

  const {
    location_interval_seconds,
    geofence_alerts_enabled,
    low_battery_threshold,
    privacy_mode
  } = req.body;

  try {
    const result = await pool.query(
      `UPDATE device_settings
       SET
         location_interval_seconds = COALESCE($1, location_interval_seconds),
         geofence_alerts_enabled = COALESCE($2, geofence_alerts_enabled),
         low_battery_threshold = COALESCE($3, low_battery_threshold),
         privacy_mode = COALESCE($4, privacy_mode)
       WHERE device_id = $5
       RETURNING *`,
      [
        location_interval_seconds ?? null,
        geofence_alerts_enabled ?? null,
        low_battery_threshold ?? null,
        privacy_mode ?? null,
        device_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Settings not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// DELETE SETTINGS
// ---------------------------------------------------------
router.delete("/:device_id", async (req: Request, res: Response) => {
  const device_id = req.params.device_id;

  try {
    const result = await pool.query(
      `DELETE FROM device_settings
       WHERE device_id = $1
       RETURNING *`,
      [device_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Settings not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
