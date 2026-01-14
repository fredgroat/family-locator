import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// ---------------------------------------------------------
// CREATE ALERT EVENT
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /alert-events hit");

  const {
    trigger_id,
    device_id,
    geofence_id,
    event_type,
    event_value
  } = req.body;

  if (!trigger_id || !event_type) {
    return res.status(400).json({
      error: "trigger_id and event_type are required"
    });
  }

  try {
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
      [
        trigger_id,
        device_id ?? null,
        geofence_id ?? null,
        event_type,
        event_value ?? null
      ]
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
      `SELECT * FROM alert_events ORDER BY created_at DESC`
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
      `SELECT * FROM alert_events WHERE id = $1`,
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
// GET EVENTS FOR A TRIGGER
// ---------------------------------------------------------
router.get("/trigger/:trigger_id", async (req: Request, res: Response) => {
  const trigger_id = req.params.trigger_id;

  try {
    const result = await pool.query(
      `SELECT * FROM alert_events WHERE trigger_id = $1 ORDER BY created_at DESC`,
      [trigger_id]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET EVENTS FOR A DEVICE
// ---------------------------------------------------------
router.get("/device/:device_id", async (req: Request, res: Response) => {
  const device_id = req.params.device_id;

  try {
    const result = await pool.query(
      `SELECT * FROM alert_events WHERE device_id = $1 ORDER BY created_at DESC`,
      [device_id]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET EVENTS FOR A GEOFENCE
// ---------------------------------------------------------
router.get("/geofence/:geofence_id", async (req: Request, res: Response) => {
  const geofence_id = req.params.geofence_id;

  try {
    const result = await pool.query(
      `SELECT * FROM alert_events WHERE geofence_id = $1 ORDER BY created_at DESC`,
      [geofence_id]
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
      `DELETE FROM alert_events
       WHERE id = $1
       RETURNING *`,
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

