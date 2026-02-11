
/*
===========================================================
DEPRECATED FILE — DO NOT USE
This file belongs to the old user_id-based membership system.
The app now uses device_id-based membership via routes/groups.ts.
Kept only for historical reference.
===========================================================
*/


// src/routes/group_members.ts
import { Router, Request, Response } from "express";
import services from "../services";

const router = Router();

// ---------------------------------------------------------
// ADD USER TO GROUP
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  const { group_id, user_id } = req.body;

  if (!group_id || !user_id) {
    return res.status(400).json({ error: "group_id and user_id are required" });
  }

  try {
    const entry = await services.groupMemberService.addMember(
      Number(group_id),
      Number(user_id)
    );

    if (!entry) {
      return res.status(409).json({ error: "User is already in this group" });
    }

    res.status(201).json(entry);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET ALL MEMBERS OF A GROUP
// ---------------------------------------------------------
router.get("/:group_id", async (req: Request, res: Response) => {
  const groupId = Number(req.params.group_id);

  try {
    const members = await services.groupMemberService.getMembers(groupId);
    res.json(members);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// REMOVE USER FROM GROUP
// ---------------------------------------------------------
router.delete("/", async (req: Request, res: Response) => {
  const { group_id, user_id } = req.body;

  if (!group_id || !user_id) {
    return res.status(400).json({ error: "group_id and user_id are required" });
  }

  try {
    const entry = await services.groupMemberService.removeMember(
      Number(group_id),
      Number(user_id)
    );

    if (!entry) {
      return res.status(404).json({ error: "Membership not found" });
    }

    res.json({ message: "User removed from group" });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
