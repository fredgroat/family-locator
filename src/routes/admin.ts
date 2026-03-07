import { Router } from "express";
import db from "../db";
import { requireAuth } from "../middleware/requireAuth";
import { requireAdmin } from "../middleware/requireAdmin";

const router = Router();

router.use(requireAuth);
router.use(requireAdmin);

// -------------------------------------------------------------
// GET /api/admin/groups  (list groups with pagination)
// -------------------------------------------------------------
router.get("/groups", async (req, res) => {
  try {
    const page = parseInt(req.query.page as string, 10) || 1;
    const pageSize = parseInt(req.query.pageSize as string, 10) || 20;
    const offset = (page - 1) * pageSize;

    const groups = await db.query(
      `SELECT id AS groupId, name, owner_id AS ownerUserId, created_at AS createdAt
       FROM groups
       ORDER BY name ASC
       LIMIT $1 OFFSET $2`,
      [pageSize, offset]
    );

    const totalResult = await db.query(`SELECT COUNT(*) AS total FROM groups`);
    const totalGroups = parseInt(totalResult.rows[0].total, 10);

    res.json({
      page,
      pageSize,
      totalGroups,
      groups: groups.rows,
    });
  } catch (err) {
    console.error("Error in GET /api/admin/groups:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// -------------------------------------------------------------
// GET /api/admin/groups/:groupId  (full group detail)
// -------------------------------------------------------------
router.get("/groups/:groupId", async (req, res) => {
  try {
    const groupId = parseInt(req.params.groupId, 10);
    if (isNaN(groupId)) {
      return res.status(400).json({ error: "Invalid groupId" });
    }

    // 1. Fetch group
    const groupResult = await db.query(
      `SELECT id AS groupId, name, owner_id AS ownerUserId, created_at AS createdAt
       FROM groups
       WHERE id = $1`,
      [groupId]
    );

    if (groupResult.rows.length === 0) {
      return res.status(404).json({ error: "Group not found" });
    }

    const group = groupResult.rows[0];

    // 2. Fetch group members
    const membersResult = await db.query(
      `SELECT id, device_id AS deviceId, user_id AS userId
       FROM group_members
       WHERE group_id = $1`,
      [groupId]
    );

    const memberRows = membersResult.rows;

    const userIds = [...new Set(memberRows.map(m => m.userId).filter(Boolean))];
    const deviceIds = memberRows.map(m => m.deviceId);

    // 3. Fetch users
    let usersById: Record<number, any> = {};
    if (userIds.length > 0) {
      const usersResult = await db.query(
        `SELECT id AS userId, display_name AS displayName, email
         FROM users
         WHERE id = ANY($1)`,
        [userIds]
      );
      usersById = Object.fromEntries(usersResult.rows.map(u => [u.userId, u]));
    }

    // 4. Fetch devices
    let devicesById: Record<number, any> = {};
    if (deviceIds.length > 0) {
      const devicesResult = await db.query(
        `SELECT id AS deviceId, user_id AS userId, device_name AS deviceName, last_seen AS lastSeen, battery
         FROM devices
         WHERE id = ANY($1)`,
        [deviceIds]
      );
      devicesById = Object.fromEntries(devicesResult.rows.map(d => [d.deviceId, d]));
    }

    // Build user-based members
    const members = userIds.map(userId => {
      const user = usersById[userId];
      const devices = Object.values(devicesById).filter(d => d.userId === userId);
      return { ...user, devices };
    });

    // Add device-only members (no user)
    const deviceOnlyMembers = memberRows
      .filter(m => !m.userId)
      .map(m => ({
        userId: null,
        displayName: null,
        devices: [devicesById[m.deviceId]].filter(Boolean)
      }));

    const allMembers = [...members, ...deviceOnlyMembers];

    // 5. Fetch invites
    const invitesResult = await db.query(
      `SELECT id AS inviteId, device_id AS deviceId, sender_device_id AS senderDeviceId, created_at AS createdAt
       FROM group_invites
       WHERE group_id = $1
       ORDER BY created_at DESC`,
      [groupId]
    );

    const invites = invitesResult.rows;

    res.json({
      ...group,
      memberCount: allMembers.length,
      deviceCount: Object.keys(devicesById).length,
      members: allMembers,
      invites
    });

  } catch (err) {
    console.error("Error in GET /api/admin/groups/:groupId:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
