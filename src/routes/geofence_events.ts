import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// ---------------------------------------------------------
// CREATE GEOFENCE EVENT
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /geofence-events hit");

  const { geofence_id, device_id, event_type } = req.body;

  if (!geofence_id || !device_id || !event_type) {
    return res.status(400).json({
      error: "geofence_id, device_id, and event_type are required"
    });
  }

  if (!["enter", "exit"].includes(event_type)) {
    return res.status(400).json({
      error: "event_type must be 'enter' or 'exit'"
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO geofence_events (geofence_id, device_id, event_type)
       VALUES ($1, $2, $3)
       RETURNING id, geofence_id, device_id, event_type, created_at`,
      [geofence_id, device_id, event_type]
    );

    res.status(201).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET ALL EVENTS
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, geofence_id, device_id, event_type, created_at
       FROM geofence_events
       ORDER BY created_at DESC`
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET SINGLE EVENT
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  const id = req.params.id;

  try {
    const result = await pool.query(
      `SELECT id, geofence_id, device_id, event_type, created_at
       FROM geofence_events
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET EVENTS BY GEOFENCE
// ---------------------------------------------------------
router.get("/geofence/:geofence_id", async (req: Request, res: Response) => {
  const geofence_id = req.params.geofence_id;

  try {
    const result = await pool.query(
      `SELECT id, geofence_id, device_id, event_type, created_at
       FROM geofence_events
       WHERE geofence_id = $1
       ORDER BY created_at DESC`,
      [geofence_id]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET EVENTS BY DEVICE
// ---------------------------------------------------------
router.get("/device/:device_id", async (req: Request, res: Response) => {
  const device_id = req.params.device_id;

  try {
    const result = await pool.query(
      `SELECT id, geofence_id, device_id, event_type, created_at
       FROM geofence_events
       WHERE device_id = $1
       ORDER BY created_at DESC`,
      [device_id]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// DELETE EVENT
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  const id = req.params.id;

  try {
    const result = await pool.query(
      `DELETE FROM geofence_events
       WHERE id = $1
       RETURNING id, geofence_id, device_id, event_type, created_at`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
