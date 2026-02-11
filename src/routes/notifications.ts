import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

/* ---------------------------------------------------------
   CREATE NOTIFICATION
--------------------------------------------------------- */
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /notifications hit");

  const { device_id, message, is_read } = req.body;

  if (!device_id || !message) {
    return res.status(400).json({
      error: "device_id and message are required"
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO notifications (device_id, message, is_read)
       VALUES ($1, $2, $3)
       RETURNING id, device_id, message, is_read, created_at`,
      [
        device_id,
        message,
        is_read ?? false
      ]
    );

    res.status(201).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/* ---------------------------------------------------------
   READ ALL NOTIFICATIONS
--------------------------------------------------------- */
router.get("/", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, device_id, message, is_read, created_at
       FROM notifications
       ORDER BY created_at DESC`
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/* ---------------------------------------------------------
   READ SINGLE NOTIFICATION
--------------------------------------------------------- */
router.get("/:id", async (req: Request, res: Response) => {
  const id = req.params.id;

  try {
    const result = await pool.query(
      `SELECT id, device_id, message, is_read, created_at
       FROM notifications
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Notification not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/* ---------------------------------------------------------
   GET NOTIFICATIONS FOR A DEVICE (INBOX)
--------------------------------------------------------- */
router.get("/inbox/:deviceId", async (req: Request, res: Response) => {
  console.log("▶ GET /notifications/inbox hit:", req.params.deviceId);

  const deviceId = req.params.deviceId;

  try {
    const result = await pool.query(
      `SELECT id, device_id, message, is_read, created_at
       FROM notifications
       WHERE device_id = $1
       ORDER BY created_at DESC`,
      [deviceId]
    );

    res.status(200).json({ notifications: result.rows });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/* ---------------------------------------------------------
   GET UNREAD NOTIFICATIONS
--------------------------------------------------------- */
router.get("/unread/:deviceId", async (req: Request, res: Response) => {
  const deviceId = req.params.deviceId;

  try {
    const result = await pool.query(
      `SELECT id, device_id, message, is_read, created_at
       FROM notifications
       WHERE device_id = $1 AND is_read = false
       ORDER BY created_at DESC`,
      [deviceId]
    );

    res.status(200).json({ notifications: result.rows });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/* ---------------------------------------------------------
   GET ARCHIVED NOTIFICATIONS
--------------------------------------------------------- */
router.get("/archive/:deviceId", async (req: Request, res: Response) => {
  const deviceId = req.params.deviceId;

  try {
    const result = await pool.query(
      `SELECT id, device_id, message, is_read, created_at
       FROM notifications
       WHERE device_id = $1 AND is_archived = true
       ORDER BY created_at DESC`,
      [deviceId]
    );

    res.status(200).json({ notifications: result.rows });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/* ---------------------------------------------------------
   GET SENT NOTIFICATIONS
--------------------------------------------------------- */
router.get("/sent/:deviceId", async (req: Request, res: Response) => {
  const deviceId = req.params.deviceId;

  try {
    const result = await pool.query(
      `SELECT id, device_id, message, is_read, created_at
       FROM notifications
       WHERE device_id = $1
       ORDER BY created_at DESC`,
      [deviceId]
    );

    res.status(200).json({ notifications: result.rows });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/* ---------------------------------------------------------
   GET SYSTEM NOTIFICATIONS
--------------------------------------------------------- */
router.get("/system/:deviceId", async (req: Request, res: Response) => {
  const deviceId = req.params.deviceId;

  try {
    const result = await pool.query(
      `SELECT id, device_id, message, is_read, created_at
       FROM notifications
       WHERE device_id = $1 AND type = 'system'
       ORDER BY created_at DESC`,
      [deviceId]
    );

    res.status(200).json({ notifications: result.rows });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/* ---------------------------------------------------------
   UPDATE NOTIFICATION
--------------------------------------------------------- */
router.put("/:id", async (req: Request, res: Response) => {
  const id = req.params.id;
  const { device_id, message, is_read } = req.body;

  if (
    device_id === undefined &&
    message === undefined &&
    is_read === undefined
  ) {
    return res.status(400).json({
      error: "At least one field is required to update"
    });
  }

  try {
    const result = await pool.query(
      `UPDATE notifications
       SET device_id = COALESCE($1, device_id),
           message = COALESCE($2, message),
           is_read = COALESCE($3, is_read)
       WHERE id = $4
       RETURNING id, device_id, message, is_read, created_at`,
      [
        device_id ?? null,
        message ?? null,
        is_read ?? null,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Notification not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/* ---------------------------------------------------------
   DELETE NOTIFICATION
--------------------------------------------------------- */
router.delete("/:id", async (req: Request, res: Response) => {
  const id = req.params.id;

  try {
    const result = await pool.query(
      `DELETE FROM notifications
       WHERE id = $1
       RETURNING id, device_id, message, is_read, created_at`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Notification not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
