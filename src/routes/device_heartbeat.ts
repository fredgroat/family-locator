import { Router, Request, Response } from "express";
import pool from "../db";
import { runAlertEvaluation } from "../services/alertEngine";

const router = Router();

// ---------------------------------------------------------
// CREATE HEARTBEAT ENTRY
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /device-heartbeat hit");

  const { device_id, battery, signal_strength } = req.body;

  if (!device_id) {
    return res.status(400).json({ error: "device_id is required" });
  }

  try {
    // Insert heartbeat log
    const result = await pool.query(
      `INSERT INTO device_heartbeat_log (device_id, battery, signal_strength)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [device_id, battery ?? null, signal_strength ?? null]
    );

    const entry = result.rows[0];

    // Update device_status live snapshot
    await pool.query(
      `INSERT INTO device_status (device_id, last_battery, is_online, last_seen)
       VALUES ($1, $2, true, NOW())
       ON CONFLICT (device_id)
       DO UPDATE SET
         last_battery = COALESCE($2, device_status.last_battery),
         is_online = true,
         last_seen = NOW()`,
      [device_id, battery ?? null]
    );

    // Run alert evaluation (low battery, no movement, etc.)
    await runAlertEvaluation(device_id);

    res.status(201).json({ entry });

  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET HEARTBEAT LOG FOR A DEVICE
// ---------------------------------------------------------
router.get("/device/:device_id", async (req: Request, res: Response) => {
  const device_id = req.params.device_id;

  try {
    const result = await pool.query(
      `SELECT *
       FROM device_heartbeat_log
       WHERE device_id = $1
       ORDER BY recorded_at DESC`,
      [device_id]
    );

    res.status(200).json(result.rows);

  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
