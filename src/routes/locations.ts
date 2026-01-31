import express from "express";
import pool from "../db";

const router = express.Router();

/**
 * ---------------------------------------------------------
 * POST /locations
 * Device sends its current location
 * ---------------------------------------------------------
 */
router.post("/", async (req, res) => {
  const { device_id, lat, lng, accuracy } = req.body;

  if (!device_id || lat == null || lng == null) {
    return res.status(400).json({
      error: "device_id, lat, and lng are required",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO device_locations (device_id, lat, lng, accuracy)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [device_id, lat, lng, accuracy || null]
    );

    res.status(201).json({
      status: "ok",
      location: result.rows[0],
    });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/**
 * ---------------------------------------------------------
 * GET /locations/device/:deviceId
 * Latest location for a device
 * ---------------------------------------------------------
 */
router.get("/device/:deviceId", async (req, res) => {
  const { deviceId } = req.params;

  try {
    const result = await pool.query(
      `SELECT *
       FROM device_locations
       WHERE device_id = $1
       ORDER BY timestamp DESC
       LIMIT 1`,
      [deviceId]
    );

    res.json({
      location: result.rows[0] || null,
    });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/**
 * ---------------------------------------------------------
 * GET /locations/group/:groupId
 * Latest locations for all group members
 * ---------------------------------------------------------
 */
router.get("/group/:groupId", async (req, res) => {
  const { groupId } = req.params;

  try {
    const result = await pool.query(
      `SELECT l.*
       FROM group_members gm
       JOIN device_locations l ON l.device_id = gm.device_id
       WHERE gm.group_id = $1
       AND l.timestamp = (
         SELECT MAX(timestamp)
         FROM device_locations
         WHERE device_id = gm.device_id
       )`,
      [groupId]
    );

    res.json({
      locations: result.rows,
    });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/**
 * ---------------------------------------------------------
 * ⭐ NEW — GET /locations/history/:deviceId
 * Last 10 locations for a device (for trails)
 * ---------------------------------------------------------
 */
router.get("/history/:deviceId", async (req, res) => {
  const { deviceId } = req.params;

  try {
    const result = await pool.query(
      `SELECT *
       FROM device_locations
       WHERE device_id = $1
       ORDER BY timestamp DESC
       LIMIT 10`,
      [deviceId]
    );

    res.json({
      history: result.rows,
    });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
