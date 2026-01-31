import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// ---------------------------------------------------------
// CREATE HISTORY ENTRY
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /notification-history hit");

  const {
    user_id,
    device_id,
    trigger_id,
    event_id,
    message
  } = req.body;

  if (!user_id || !message) {
    return res.status(400).json({ error: "user_id and message are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO notification_history (
          user_id, device_id, trigger_id, event_id, message
       )
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        user_id,
        device_id ?? null,
        trigger_id ?? null,
        event_id ?? null,
        message
      ]
    );

    res.status(201).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET ALL HISTORY ENTRIES
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  console.log("▶ GET /notification-history hit");

  try {
    const result = await pool.query(
      `SELECT *
       FROM notification_history
       ORDER BY delivered_at DESC`
    );

    res.json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});


// ---------------------------------------------------------
export default router;
