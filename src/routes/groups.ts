import { Router, Request, Response } from "express";
import services from "../services";
import pool from "../db";


const router = Router();


// ---------------------------------------------------------
// Helper: Suggest next group name
// ---------------------------------------------------------

function suggestName(name: string): string {
  const match = name.match(/^(.*?)(\s+)(\d+)$/);

  if (!match) {
    return `${name} 2`;
  }

  const base = match[1];
  const space = match[2];
  const num = parseInt(match[3], 10);

  return `${base}${space}${num + 1}`;
}


// ---------------------------------------------------------
// CREATE GROUP + auto-join device
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  const { name, description, owner_id, device_id } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Group name is required" });
  }

  if (!owner_id) {
    return res.status(400).json({ error: "owner_id is required" });
  }

  if (!device_id) {
    return res.status(400).json({ error: "device_id is required" });
  }
try {

  // 1. Create the group
  const group = await services.groupService.createGroup(
    name,
    description || "",
    Number(owner_id)
  );

  // 2. Auto-join the device
  await pool.query(
    `INSERT INTO group_members (group_id, device_id)
     VALUES ($1, $2)`,
    [group.id, device_id]
  );

  return res.status(201).json({
    status: "created",
    group,
  });
} catch (err: any) {
  console.error("Service error:", err);

  // 🛑 Postgres unique constraint violation
  if (err.code === "23505") {
    return res.status(200).json({
      status: "exists",
      message: "Group already exists",
      suggestion: suggestName(name), // temporary until we add smarter logic
    });
  }

  return res.status(500).json({ error: "Internal server error" });
}


});

// ---------------------------------------------------------
// GET INVITES (optionally filtered by deviceId)
// ---------------------------------------------------------
router.get("/invites", async (req: Request, res: Response) => {
  const { deviceId } = req.query;

  if (!deviceId) {
    return res.status(400).json({ error: "Missing deviceId query parameter" });
  }

  try {
    const result = await pool.query(
      `SELECT gi.id, g.name AS "groupName"
       FROM group_invites gi
       JOIN groups g ON g.id = gi.group_id
       WHERE gi.device_id = $1`,
      [deviceId]
    );

    res.json({ invites: result.rows });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});


// ---------------------------------------------------------
// GET ALL GROUPS
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  console.log(">>> GET /groups route LOADED");

  try {
    const groups = await services.groupService.getAllGroups();
    res.status(200).json(groups);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET GROUPS (optionally filtered by deviceId)
// ---------------------------------------------------------
router.get("/", async (req: Request, res: Response) => {
  const { deviceId } = req.query;

  if (deviceId) {
    console.log("▶ GET /groups?deviceId hit:", deviceId);

    try {
      const result = await pool.query(
        `
        SELECT g.*
        FROM group_members gm
        JOIN groups g ON g.id = gm.group_id
        WHERE gm.device_id = $1
        `,
        [deviceId]
      );

      return res.json({ groups: result.rows });
    } catch (err) {
      console.error("DB error:", err);
      return res.status(500).json({ error: "Database error" });
    }
  }

  // fallback: return all groups
  try {
    const groups = await services.groupService.getAllGroups();
    return res.status(200).json(groups);
  } catch (err) {
    console.error("Service error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET GROUP BY ID
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const entry = await services.groupService.getGroupById(id);

    if (!entry) {
      return res.status(404).json({ error: "Group not found" });
    }

    res.json(entry);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// UPDATE GROUP
// ---------------------------------------------------------
router.put("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { name, description } = req.body;

  if (!name && description === undefined) {
    return res.status(400).json({
      error: "At least one field (name or description) is required to update"
    });
  }

  try {
    const entry = await services.groupService.updateGroup(
      id,
      name ?? null,
      description ?? null
    );

    if (!entry) {
      return res.status(404).json({ error: "Group not found" });
    }

    res.json(entry);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// DELETE GROUP
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const entry = await services.groupService.deleteGroup(id);

    if (!entry) {
      return res.status(404).json({ error: "Group not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET MEMBERS OF A GROUP
// ---------------------------------------------------------
router.get("/:id/members", async (req: Request, res: Response) => {
  const groupId = Number(req.params.id);

  try {
    const members = await services.groupService.getGroupMembers(groupId);
    res.json({ members });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// INVITE A DEVICE TO A GROUP
// ---------------------------------------------------------
router.post("/:id/invite", async (req: Request, res: Response) => {
  const groupId = Number(req.params.id);
  const { targetDeviceId, senderDeviceId } = req.body;

  if (!targetDeviceId || !senderDeviceId) {
    return res.status(400).json({
      error: "targetDeviceId and senderDeviceId are required"
    });
  }

  try {
    const invite = await services.groupService.inviteToGroup(
      groupId,
      targetDeviceId,
      senderDeviceId
    );

    res.status(201).json({ status: "ok", invite });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});


export default router;
