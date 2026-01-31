// src/services/browserDeviceService.ts
import db from "../db";

export default {
  async register(deviceId: string, platform: string = "browser") {
    // Check if device already exists
    const existing = await db.query(
      "SELECT * FROM browser_devices WHERE device_id = $1",
      [deviceId]
    );

    if (existing.rows.length > 0) {
      return existing.rows[0];
    }

    // Insert new browser device
    const result = await db.query(
      `INSERT INTO browser_devices (device_id, platform, created_at)
       VALUES ($1, $2, NOW())
       RETURNING *`,
      [deviceId, platform]
    );

    return result.rows[0];
  },

  async get(deviceId: string) {
    const result = await db.query(
      "SELECT * FROM browser_devices WHERE device_id = $1",
      [deviceId]
    );

    return result.rows[0] || null;
  }
};
