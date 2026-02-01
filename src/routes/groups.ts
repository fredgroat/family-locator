// src/routes/groups.ts
import { Router } from "express";
import db from "../db";

const router = Router();

/*
===========================================================
GROUPS ROUTES — FULLY UPDATED
Aligned with actual DB schema (group_invites.device_id TEXT)
===========================================================
*/

/* ---------------------------------------------------------
   GET /groups
--------------------------------------------------------- */
router.get("/", async (req, res) => {
  try {
    const result = await db.query(`
      SELECT id, name, description, owner_id
      FROM groups
      ORDER BY name ASC
    `);

    res.json({ groups: result.rows });
  } catch (err) {
    console.error("GET /groups error:", err);
    res.status(500).json({ error: "Failed to load groups" });
  }
});

/* ---------------------------------------------------------
   GET /groups/invites?deviceId=xxx
   FIXED: uses correct column "device_id"
--------------------------------------------------------- */
router.get("/invites", async (req, res) => {
  const deviceId = req.query.deviceId;

  if (!deviceId) {
    return res.status(400).json({ error: "Missing deviceId" });
  }

  try {
    const invites = await db.query(`
      SELECT
        gi.id,
        gi.group_id AS "groupId",
        g.name AS "groupName"
      FROM group_invites gi
      JOIN groups g ON gi.group_id = g.id
      WHERE gi.device_id = $1
      ORDER BY gi.id DESC
    `, [deviceId]);

    res.json({ invites: invites.rows });
  } catch (err) {
    console.error("GET /groups/invites error:", err);
    res.status(500).json({ error: "Failed to load invites" });
  }
});

/* ---------------------------------------------------------
   POST /groups
--------------------------------------------------------- */
router.post("/", async (req, res) => {
  const { name, description, owner_id, device_id } = req.body;

  if (!name || !owner_id || !device_id) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    // Check if group exists
    const existing = await db.query(
      `SELECT id FROM groups WHERE name = $1`,
      [name]
    );

    if (existing.rows.length > 0) {
      return res.json({
        status: "exists",
        suggestion: `${name}-${Math.floor(Math.random() * 1000)}`
      });
    }

    // Create group
    const result = await db.query(`
      INSERT INTO groups (name, description, owner_id)
      VALUES ($1, $2, $3)
      RETURNING id, name
    `, [name, description, owner_id]);

    const groupId = result.rows[0].id;

    // Add creator to group
    await db.query(`
      INSERT INTO group_members (group_id, device_id)
      VALUES ($1, $2)
    `, [groupId, device_id]);

    res.json({ status: "ok", group: result.rows[0] });
  } catch (err) {
    console.error("POST /groups error:", err);
    res.status(500).json({ error: "Failed to create group" });
  }
});

/* ---------------------------------------------------------
   POST /groups/:groupId/invite
   FIXED: uses correct column "device_id"
--------------------------------------------------------- */
router.post("/:groupId/invite", async (req, res) => {
  const groupId = Number(req.params.groupId);
  const { accept, targetDeviceId, senderDeviceId } = req.body;

  if (!groupId) {
    return res.status(400).json({ error: "Missing groupId" });
  }

  // Accepting an invite
  if (accept === true) {
    try {
      // Add device to group
      await db.query(`
        INSERT INTO group_members (group_id, device_id)
        VALUES ($1, $2)
        ON CONFLICT DO NOTHING
      `, [groupId, targetDeviceId]);

      // Remove invite
      await db.query(`
        DELETE FROM group_invites
        WHERE group_id = $1 AND device_id = $2
      `, [groupId, targetDeviceId]);

      return res.json({ status: "accepted" });
    } catch (err) {
      console.error("Accept invite error:", err);
      return res.status(500).json({ error: "Failed to accept invite" });
    }
  }

  // Sending an invite
  try {
    await db.query(`
      INSERT INTO group_invites (group_id, device_id)
      VALUES ($1, $2)
    `, [groupId, targetDeviceId]);

    res.json({ status: "sent" });
  } catch (err) {
    console.error("Send invite error:", err);
    res.status(500).json({ error: "Failed to send invite" });
  }
});

/* ---------------------------------------------------------
   GET /groups/:groupId
--------------------------------------------------------- */
router.get("/:groupId", async (req, res) => {
  const groupId = Number(req.params.groupId);

  try {
    const result = await db.query(`
      SELECT id, name, description, owner_id
      FROM groups
      WHERE id = $1
    `, [groupId]);

    res.json({ group: result.rows[0] });
  } catch (err) {
    console.error("GET /groups/:groupId error:", err);
    res.status(500).json({ error: "Failed to load group" });
  }
});

/* ---------------------------------------------------------
   GET /groups/:groupId/members
--------------------------------------------------------- */
router.get("/:groupId/members", async (req, res) => {
  const groupId = Number(req.params.groupId);

  try {
    const result = await db.query(`
      SELECT device_id
      FROM group_members
      WHERE group_id = $1
    `, [groupId]);

    res.json({ members: result.rows });
  } catch (err) {
    console.error("GET /groups/:groupId/members error:", err);
    res.status(500).json({ error: "Failed to load members" });
  }
});

export default router;
