import { Router, Request, Response } from "express";
import pool from "../db";

import { runAlertEvaluation } from "../services/alertEngine";
import { runGeofenceDetectionForLocation } from "../services/geofenceEngine";

const router = Router();

// ---------------------------------------------------------
// POST /locations  (ingest a new device location)
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  const { device_id, latitude, longitude } = req.body;

  if (!device_id || !latitude || !longitude) {
    return res.status(400).json({
      error: "device_id, latitude, longitude required"
    });
  }

  try {
    // 1. Insert into location_history
    const result = await pool.query(
      `INSERT INTO location_history (device_id, latitude, longitude)
       VALUES ($1, $2, $3)
       RETURNING id, device_id, latitude, longitude, timestamp`,
      [device_id, latitude, longitude]
    );

    const location = result.rows[0];

    // 2. Update device_status
    await pool.query(
      `UPDATE device_status
       SET last_latitude = $1,
           last_longitude = $2,
           last_seen = NOW()
       WHERE device_id = $3`,
      [latitude, longitude, device_id]
    );

    // 3. Trigger alert engine
    await runAlertEvaluation(device_id);

    // 4. Trigger geofence engine for this location
    await runGeofenceDetectionForLocation(location.id);

    res.status(201).json(location);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});


// ---------------------------------------------------------
// GET /locations  (get all locations)
// ---------------------------------------------------------
router.get("/", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, latitude, longitude, recorded_at
       FROM locations
       ORDER BY recorded_at DESC`
    );

    res.json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET /locations/:id  (get a single location by ID)
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `SELECT id, user_id, latitude, longitude, recorded_at
       FROM locations
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Location not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// DELETE /locations/:id  (delete a location)
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM locations
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Location not found" });
    }

    res.json({ success: true, deleted_id: id });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET /locations/user/:id  (all locations for a user)
// ---------------------------------------------------------
router.get("/user/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `SELECT id, user_id, latitude, longitude, recorded_at
       FROM locations
       WHERE user_id = $1
       ORDER BY recorded_at DESC`,
      [id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET /locations/latest?userId=1
// ---------------------------------------------------------
router.get("/latest", async (req: Request, res: Response) => {
  const userId = req.query.userId;

  if (!userId) {
    return res.status(400).json({ error: "userId query param required" });
  }

  try {
    const result = await pool.query(
      `SELECT id, user_id, latitude, longitude, recorded_at
       FROM locations
       WHERE user_id = $1
       ORDER BY recorded_at DESC
       LIMIT 1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "No locations found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET /locations/history?userId=1
// ---------------------------------------------------------
router.get("/history", async (req: Request, res: Response) => {
  const userId = req.query.userId;

  if (!userId) {
    return res.status(400).json({ error: "userId query param required" });
  }

  try {
    const result = await pool.query(
      `SELECT id, user_id, latitude, longitude, recorded_at
       FROM locations
       WHERE user_id = $1
       ORDER BY recorded_at DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
