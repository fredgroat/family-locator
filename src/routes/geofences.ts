import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// ---------------------------------------------------------
// CREATE GEOFENCE
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /geofences hit");

  const { user_id, group_id, name, latitude, longitude, radius_meters } = req.body;

  if (!user_id || !name || latitude === undefined || longitude === undefined || !radius_meters) {
    return res.status(400).json({
      error: "user_id, name, latitude, longitude, and radius_meters are required"
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO geofences (user_id, group_id, name, latitude, longitude, radius_meters)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, user_id, group_id, name, latitude, longitude, radius_meters, created_at`,
      [
        user_id,
        group_id ?? null,
        name,
        latitude,
        longitude,
        radius_meters
      ]
    );

    res.status(201).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET ALL GEOFENCES
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, group_id, name, latitude, longitude, radius_meters, created_at
       FROM geofences
       ORDER BY created_at DESC`
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET SINGLE GEOFENCE
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  const id = req.params.id;

  try {
    const result = await pool.query(
      `SELECT id, user_id, group_id, name, latitude, longitude, radius_meters, created_at
       FROM geofences
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Geofence not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// UPDATE GEOFENCE
// ---------------------------------------------------------
router.put("/:id", async (req: Request, res: Response) => {
  const id = req.params.id;
  const { user_id, group_id, name, latitude, longitude, radius_meters } = req.body;

  if (
    user_id === undefined &&
    group_id === undefined &&
    name === undefined &&
    latitude === undefined &&
    longitude === undefined &&
    radius_meters === undefined
  ) {
    return res.status(400).json({
      error: "At least one field is required to update"
    });
  }

  try {
    const result = await pool.query(
      `UPDATE geofences
       SET user_id = COALESCE($1, user_id),
           group_id = COALESCE($2, group_id),
           name = COALESCE($3, name),
           latitude = COALESCE($4, latitude),
           longitude = COALESCE($5, longitude),
           radius_meters = COALESCE($6, radius_meters)
       WHERE id = $7
       RETURNING id, user_id, group_id, name, latitude, longitude, radius_meters, created_at`,
      [
        user_id ?? null,
        group_id ?? null,
        name ?? null,
        latitude ?? null,
        longitude ?? null,
        radius_meters ?? null,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Geofence not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// DELETE GEOFENCE
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  const id = req.params.id;

  try {
    const result = await pool.query(
      `DELETE FROM geofences
       WHERE id = $1
       RETURNING id, user_id, group_id, name, latitude, longitude, radius_meters, created_at`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Geofence not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
