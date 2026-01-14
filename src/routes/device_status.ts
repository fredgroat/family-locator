import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// ---------------------------------------------------------
// UPSERT DEVICE STATUS
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /device-status hit");

  const {
    device_id,
    last_latitude,
    last_longitude,
    last_battery,
    is_online
  } = req.body;

  if (!device_id) {
    return res.status(400).json({ error: "device_id is required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO device_status (
          device_id, last_latitude, last_longitude, last_battery, is_online
       )
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (device_id)
       DO UPDATE SET
         last_latitude = COALESCE($2, device_status.last_latitude),
         last_longitude = COALESCE($3, device_status.last_longitude),
         last_battery = COALESCE($4, device_status.last_battery),
         is_online = COALESCE($5, device_status.is_online),
         last_seen = NOW()
       RETURNING *`,
      [
        device_id,
        last_latitude ?? null,
        last_longitude ?? null,
        last_battery ?? null,
        is_online ?? null
      ]
    );

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET STATUS FOR A DEVICE
// ---------------------------------------------------------
router.get("/device/:device_id", async (req: Request, res: Response) => {
  const device_id = req.params.device_id;

  try {
    const result = await pool.query(
      `SELECT * FROM device_status WHERE device_id = $1`,
      [device_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Status not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
export default router;
