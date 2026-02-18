import { Router } from "express";
import db from "../db";

const router = Router();

/**
 * POST /api/register
 * Creates a new user + device pair.
 *
 * Body:
 *   - deviceToken
 *   - fingerprint_hashed
 *   - displayName
 *
 * Returns:
 *   - { user: {...}, device: {...} }
 */
router.post("/", async (req, res) => {
  try {
    const { deviceToken, fingerprint_hashed, displayName } = req.body;

    if (!deviceToken || !fingerprint_hashed || !displayName) {
      return res.status(400).json({
        error: "Missing deviceToken, fingerprint_hashed, or displayName",
      });
    }

    // Prevent duplicate device registration
    const existingDeviceResult = await db.query(
      `SELECT * FROM devices WHERE device_token = $1`,
      [deviceToken]
    );

    if (existingDeviceResult.rows.length > 0) {
      return res.status(400).json({
        error: "Device already registered",
      });
    }

    // Create user
    const userResult = await db.query(
      `
      INSERT INTO users (display_name)
      VALUES ($1)
      RETURNING id, display_name
      `,
      [displayName]
    );

    const user = userResult.rows[0];

    // Create device — ⭐ FIXED: added platform = 'web'
    const deviceResult = await db.query(
      `
      INSERT INTO devices (
        user_id,
        device_token,
        fingerprint_hashed,
        device_description,
        platform
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, device_token, fingerprint_hashed, device_description, platform
      `,
      [
        user.id,
        deviceToken,
        fingerprint_hashed,
        "Browser Device",
        "web" // ⭐ REQUIRED to satisfy NOT NULL constraint
      ]
    );

    const device = deviceResult.rows[0];

    return res.json({
      user,
      device,
    });
  } catch (err) {
    console.error("Error in POST /api/register:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
