import { Router, Request, Response } from "express";
import pool from "../db";
import { runGeofenceDetectionForLocation } from "../services/geofenceEngine";

const router = Router();

// ---------------------------------------------------------
// CREATE LOCATION HISTORY ENTRY
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /location-history hit");

  const { device_id, latitude, longitude, accuracy } = req.body;

  if (!device_id || latitude === undefined || longitude === undefined) {
    return res.status(400).json({
      error: "device_id, latitude, and longitude are required"
    });
  }

  try {
    // Insert the new location
    const result = await pool.query(
      `INSERT INTO location_history (device_id, latitude, longitude, accuracy)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [device_id, latitude, longitude, accuracy ?? null]
    );

    // Extract the inserted row
    const entry = result.rows[0];

    // Run server-side geofence detection
    await runGeofenceDetectionForLocation(entry.id);

    // Respond to client
    res.status(201).json({ entry });

  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET ALL LOCATION HISTORY
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT * FROM location_history ORDER BY timestamp DESC`
    );

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET LOCATION HISTORY FOR A DEVICE
// ---------------------------------------------------------
router.get("/device/:device_id", async (req: Request, res: Response) => {
  const device_id = req.params.device_id;

  try {
    const result = await pool.query(
      `SELECT * FROM location_history
       WHERE device_id = $1
       ORDER BY timestamp DESC`,
      [device_id]
    );

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;

