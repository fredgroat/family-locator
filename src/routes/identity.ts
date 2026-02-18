import { Router } from "express";
import db from "../db";

const router = Router();

/**
 * GET /api/identity
 * Checks whether this device is already registered.
 */
router.get("/", async (req, res) => {
  try {
    const deviceToken = req.query.deviceToken as string;
    const fingerprintHashed = req.query.fingerprint_hashed as string;

    if (!deviceToken || !fingerprintHashed) {
      return res.status(400).json({
        error: "Missing deviceToken or fingerprint_hashed",
      });
    }

    // Look up device in Postgres
    const result = await db.query(
      `
      SELECT d.*, u.id AS user_id, u.display_name
      FROM devices d
      LEFT JOIN users u ON u.id = d.user_id
      WHERE d.device_token = $1
      `,
      [deviceToken]
    );

    const device = result.rows[0];

    if (!device) {
      return res.json({
        needs_registration: true,
      });
    }

    return res.json({
      needs_registration: false,
      user: {
        id: device.user_id,
        display_name: device.display_name,
      },
      device: {
        id: device.id,
        device_token: device.device_token,
        device_description: device.device_description,
        fingerprint_hashed: device.fingerprint_hashed,
      },
    });
  } catch (err) {
    console.error("Error in GET /api/identity:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
