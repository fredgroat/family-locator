import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// ---------------------------------------------------------
// CREATE DEVICE
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  const { user_id, device_token, platform } = req.body;

  if (!user_id || !device_token || !platform) {
    return res.status(400).json({
      error: "user_id, device_token, and platform are required"
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO devices (user_id, device_token, platform)
       VALUES ($1, $2, $3)
       RETURNING id, user_id, device_token, platform, created_at`,
      [user_id, device_token, platform]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET ALL DEVICES
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, device_token, platform, created_at
       FROM devices
       ORDER BY created_at DESC`
    );

    res.json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET DEVICE BY ID
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, device_token, platform, created_at
       FROM devices
       WHERE id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Device not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// DELETE DEVICE
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `DELETE FROM devices WHERE id = $1 RETURNING id`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Device not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
