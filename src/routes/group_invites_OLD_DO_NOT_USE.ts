
/*
===========================================================
DEPRECATED FILE — DO NOT USE
This file belongs to the old email/mobile/token invite system.
The active invite system is device-to-device and lives in:
  src/routes/groups.ts
===========================================================
*/

import { Router, Request, Response } from "express";
import services from "../services";

const router = Router();

// ---------------------------------------------------------
// CREATE INVITE
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  const { group_id, inviter_id, invitee_email, invitee_mobile } = req.body;

  if (!group_id || !inviter_id) {
    return res.status(400).json({ error: "group_id and inviter_id are required" });
  }

  // At least one contact method required
  if (!invitee_email && !invitee_mobile) {
    return res.status(400).json({
      error: "At least one of invitee_email or invitee_mobile is required"
    });
  }

  // Both provided is allowed (your rule)
  try {
    const entry = await services.groupInviteService.createInvite(
      Number(group_id),
      Number(inviter_id),
      invitee_email ?? null,
      invitee_mobile ?? null
    );

    res.status(201).json(entry);
  } catch (err) {
    console.error("Error creating invite:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// LIST INVITES FOR A GROUP
// ---------------------------------------------------------
router.get("/group/:group_id", async (req: Request, res: Response) => {
  const groupId = Number(req.params.group_id);

  try {
    const invites = await services.groupInviteService.getInvitesForGroup(groupId);
    res.json(invites);
  } catch (err) {
    console.error("Error fetching invites:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// ACCEPT INVITE
// ---------------------------------------------------------
router.post("/accept", async (req: Request, res: Response) => {
  const { token, user_id } = req.body;

  if (!token || !user_id) {
    return res.status(400).json({ error: "token and user_id are required" });
  }

  try {
    const invite = await services.groupInviteService.acceptInvite(token, Number(user_id));
    if (!invite) {
      return res.status(404).json({ error: "Invite not found" });
    }

    // Add user to group
    await services.groupMemberService.addMember(invite.group_id, Number(user_id));

    res.json({ message: "Invite accepted", invite });
  } catch (err) {
    console.error("Error accepting invite:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// DECLINE INVITE
// ---------------------------------------------------------
router.post("/decline", async (req: Request, res: Response) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ error: "token is required" });
  }

  try {
    const invite = await services.groupInviteService.declineInvite(token);
    if (!invite) {
      return res.status(404).json({ error: "Invite not found" });
    }

    res.json({ message: "Invite declined", invite });
  } catch (err) {
    console.error("Error declining invite:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// DELETE INVITE
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const invite = await services.groupInviteService.deleteInvite(id);
    if (!invite) {
      return res.status(404).json({ error: "Invite not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error("Error deleting invite:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
