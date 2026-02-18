// src/routes/groups.ts
import { Router } from "express";
import db from "../db";

const router = Router();

/*
===========================================================
GROUPS ROUTES — USER‑OWNED GROUPS + DEVICE MEMBERSHIP
owner_id = user_id
group_members stores (group_id, user_id, device_id)
===========================================================
*/

/* ---------------------------------------------------------
   GET /groups
   Returns: groups + members[]
--------------------------------------------------------- */
router.get("/", async (req, res) => {
  try {
    // 1. Fetch all groups
    const groupsResult = await db.query(`
      SELECT id, name, description, owner_id
      FROM groups
      ORDER BY name ASC
    `);

    const groups = groupsResult.rows;

    // 2. For each group, fetch members with user + device info
    for (const g of groups) {
      const membersResult = await db.query(
        `
        SELECT
          gm.device_id,
          gm.user_id,
          u.display_name,
          d.device_description
        FROM group_members gm
        LEFT JOIN devices d ON gm.device_id = d.id
        LEFT JOIN users u ON gm.user_id = u.id
        WHERE gm.group_id = $1
        ORDER BY gm.device_id ASC
        `,
        [g.id]
      );

      g.members = membersResult.rows;
    }

    res.json({ groups });
  } catch (err) {
    console.error("GET /groups error:", err);
    res.status(500).json({ error: "Failed to load groups" });
  }
});

/* ---------------------------------------------------------
   GET /groups/invites?deviceId=xxx
--------------------------------------------------------- */
router.get("/invites", async (req, res) => {
  const deviceId = req.query.deviceId;

  if (!deviceId) {
    return res.status(400).json({ error: "Missing deviceId" });
  }

  try {
    const invites = await db.query(
      `
      SELECT
        gi.id,
        gi.group_id AS "groupId",
        g.name AS "groupName"
      FROM group_invites gi
      JOIN groups g ON gi.group_id = g.id
      WHERE gi.device_id = $1
      ORDER BY gi.id DESC
      `,
      [deviceId]
    );

    res.json({ invites: invites.rows });
  } catch (err) {
    console.error("GET /groups/invites error:", err);
    res.status(500).json({ error: "Failed to load invites" });
  }
});

/* ---------------------------------------------------------
   POST /groups
   Creates a new group owned by a USER
   Adds the creator's DEVICE as a member
--------------------------------------------------------- */
router.post("/", async (req, res) => {
  const { name, description, deviceId, userId } = req.body;

  if (!name || !deviceId || !userId) {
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

    // Create group — owner is the USER
    const result = await db.query(
      `
      INSERT INTO groups (name, description, owner_id)
      VALUES ($1, $2, $3)
      RETURNING id, name
      `,
      [name, description, userId]
    );

    const groupId = result.rows[0].id;

    // Add creator's device as a member
    await db.query(
      `
      INSERT INTO group_members (group_id, user_id, device_id)
      VALUES ($1, $2, $3)
      `,
      [groupId, userId, deviceId]
    );

    res.json({ status: "ok", group: result.rows[0] });
  } catch (err) {
    console.error("POST /groups error:", err);
    res.status(500).json({ error: "Failed to create group" });
  }
});

/* ---------------------------------------------------------
   POST /groups/:groupId/invite
--------------------------------------------------------- */
router.post("/:groupId/invite", async (req, res) => {
  const groupId = Number(req.params.groupId);
  const { accept, targetDeviceId, targetUserId } = req.body;

  if (!groupId) {
    return res.status(400).json({ error: "Missing groupId" });
  }

  // Accepting an invite
  if (accept === true) {
    try {
      // Add device + user to group
      await db.query(
        `
        INSERT INTO group_members (group_id, user_id, device_id)
        VALUES ($1, $2, $3)
        ON CONFLICT DO NOTHING
        `,
        [groupId, targetUserId, targetDeviceId]
      );

      // Remove invite
      await db.query(
        `
        DELETE FROM group_invites
        WHERE group_id = $1 AND device_id = $2
        `,
        [groupId, targetDeviceId]
      );

      return res.json({ status: "accepted" });
    } catch (err) {
      console.error("Accept invite error:", err);
      return res.status(500).json({ error: "Failed to accept invite" });
    }
  }

  // Sending an invite
  try {
    await db.query(
      `
      INSERT INTO group_invites (group_id, device_id)
      VALUES ($1, $2)
      `,
      [groupId, targetDeviceId]
    );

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
    const result = await db.query(
      `
      SELECT id, name, description, owner_id
      FROM groups
      WHERE id = $1
      `,
      [groupId]
    );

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
    const result = await db.query(
      `
      SELECT
        gm.device_id,
        gm.user_id,
        u.display_name,
        d.device_description
      FROM group_members gm
      LEFT JOIN devices d ON gm.device_id = d.id
      LEFT JOIN users u ON gm.user_id = u.id
      WHERE gm.group_id = $1
      ORDER BY gm.device_id ASC
      `,
      [groupId]
    );

    res.json({ members: result.rows });
  } catch (err) {
    console.error("GET /groups/:groupId/members error:", err);
    res.status(500).json({ error: "Failed to load members" });
  }
});

/* ---------------------------------------------------------
   GET /groups/:groupId/locations
   Returns latest location per device in the group
   Safe for empty groups and devices with no locations
--------------------------------------------------------- */
router.get("/:groupId/locations", async (req, res) => {
  const groupId = Number(req.params.groupId);

  if (!groupId) {
    return res.status(400).json({ error: "Missing groupId" });
  }

  try {
    // 1. Get all devices in the group
    const members = await db.query(
      `
      SELECT gm.device_id, gm.user_id, u.display_name
      FROM group_members gm
      LEFT JOIN users u ON gm.user_id = u.id
      WHERE gm.group_id = $1
      ORDER BY gm.device_id ASC
      `,
      [groupId]
    );

    if (members.rows.length === 0) {
      return res.json({ locations: [] });
    }

    // 2. For each device, get its latest location
    const locations = [];

    for (const m of members.rows) {
      const loc = await db.query(
        `
        SELECT
          device_id,
          lat AS latitude,
          lng AS longitude,
          accuracy,
          timestamp AS created_at
       FROM device_locations
        WHERE device_id = $1
        ORDER BY timestamp DESC
        LIMIT 1
        `,
        [m.device_id]
      );

      if (loc.rows.length > 0) {
        locations.push({
          deviceId: m.device_id,
          userId: m.user_id,
          displayName: m.display_name,
          latitude: loc.rows[0].latitude,
          longitude: loc.rows[0].longitude,
          accuracy: loc.rows[0].accuracy,
          timestamp: loc.rows[0].created_at,
        });
      }
    }

    res.json({ locations });
  } catch (err) {
    console.error("GET /groups/:groupId/locations error:", err);
    res.status(500).json({ error: "Failed to load locations" });
  }
});


export default router;
