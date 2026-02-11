import express from "express";
import pool from "../db";

const router = express.Router();

router.post("/", async (req, res) => {
  const { device_token, device_description } = req.body;

  if (!device_token) {
    return res.status(400).json({ error: "device_token is required" });
  }

  try {
    // 1. Check if device already exists
    const existingDevice = await pool.query(
      "SELECT id, user_id FROM devices WHERE device_token = $1",
      [device_token]
    );

    if (existingDevice.rows.length > 0) {
      const d = existingDevice.rows[0];

      // ⭐ FIX: If user_id is missing or invalid, create a new user
      let userId = d.user_id;

      if (!userId) {
        const newUser = await pool.query(
          "INSERT INTO users DEFAULT VALUES RETURNING id",
          []
        );
        userId = newUser.rows[0].id;

        // Update device to link to new user
        await pool.query(
          "UPDATE devices SET user_id = $1 WHERE id = $2",
          [userId, d.id]
        );
      }

      // Load user
      const user = await pool.query(
        "SELECT id, display_name FROM users WHERE id = $1",
        [userId]
      );

      const u = user.rows[0];

      return res.json({
        status: "existing",
        userId: u.id,
        deviceId: d.id,
        displayName: u.display_name,
        needsUserSetup: u.display_name ? false : true
      });
    }

    // 2. Create user with NO display name yet
    const newUser = await pool.query(
      "INSERT INTO users DEFAULT VALUES RETURNING id",
      []
    );

    const userId = newUser.rows[0].id;

    // 3. Create device linked to user
    const newDevice = await pool.query(
      "INSERT INTO devices (user_id, device_token, platform, device_description) VALUES ($1, $2, $3, $4) RETURNING id",
      [userId, device_token, "unknown", device_description || null]
    );

    const deviceId = newDevice.rows[0].id;

    return res.json({
      status: "created",
      userId,
      deviceId,
      displayName: null,
      needsUserSetup: true
    });

  } catch (err) {
    console.error("registerDevice error:", err);
    return res.status(500).json({ error: "internal server error" });
  }
});

export default router;

