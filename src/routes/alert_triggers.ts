import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// ---------------------------------------------------------
// CREATE ALERT TRIGGER
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /alert-triggers hit");

  const {
    user_id,
    device_id,
    geofence_id,
    trigger_type,
    threshold_value
  } = req.body;

  if (!user_id || !trigger_type) {
    return res.status(400).json({
      error: "user_id and trigger_type are required"
    });
  }

  try {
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
      [
        user_id,
        device_id ?? null,
        geofence_id ?? null,
        trigger_type,
        threshold_value ?? null
      ]
    );

    res.status(201).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET ALL TRIGGERS
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT * FROM alert_triggers ORDER BY created_at DESC`
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET TRIGGERS FOR A USER
// ---------------------------------------------------------
router.get("/user/:user_id", async (req: Request, res: Response) => {
  const user_id = req.params.user_id;

  try {
    const result = await pool.query(
      `SELECT * FROM alert_triggers WHERE user_id = $1 ORDER BY created_at DESC`,
      [user_id]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET TRIGGERS FOR A DEVICE
// ---------------------------------------------------------
router.get("/device/:device_id", async (req: Request, res: Response) => {
  const device_id = req.params.device_id;

  try {
    const result = await pool.query(
      `SELECT * FROM alert_triggers WHERE device_id = $1 ORDER BY created_at DESC`,
      [device_id]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET TRIGGERS FOR A GEOFENCE
// ---------------------------------------------------------
router.get("/geofence/:geofence_id", async (req: Request, res: Response) => {
  const geofence_id = req.params.geofence_id;

  try {
    const result = await pool.query(
      `SELECT * FROM alert_triggers WHERE geofence_id = $1 ORDER BY created_at DESC`,
      [geofence_id]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// UPDATE TRIGGER
// ---------------------------------------------------------
router.put("/:id", async (req: Request, res: Response) => {
  const id = req.params.id;

  const {
    device_id,
    geofence_id,
    trigger_type,
    threshold_value,
    is_active
  } = req.body;

  try {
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
      [
        device_id ?? null,
        geofence_id ?? null,
        trigger_type ?? null,
        threshold_value ?? null,
        is_active ?? null,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Trigger not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// DELETE TRIGGER
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  const id = req.params.id;

  try {
    const result = await pool.query(
      `DELETE FROM alert_triggers
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Trigger not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
