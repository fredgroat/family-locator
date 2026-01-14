import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// Add a user to a group
router.post("/", async (req: Request, res: Response) => {
  const { group_id, user_id } = req.body;

  if (!group_id || !user_id) {
    return res.status(400).json({ error: "group_id and user_id are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO group_members (group_id, user_id)
       VALUES ($1, $2)
       ON CONFLICT (group_id, user_id) DO NOTHING
       RETURNING *`,
      [group_id, user_id]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({ error: "User is already in this group" });
    }

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error adding group member:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all members of a group
router.get("/:group_id", async (req: Request, res: Response) => {
  const { group_id } = req.params;

  try {
    const result = await pool.query(
      `SELECT gm.*, u.username, u.email
       FROM group_members gm
       JOIN users u ON gm.user_id = u.id
       WHERE gm.group_id = $1`,
      [group_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching group members:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Remove a user from a group
router.delete("/", async (req: Request, res: Response) => {
  const { group_id, user_id } = req.body;

  if (!group_id || !user_id) {
    return res.status(400).json({ error: "group_id and user_id are required" });
  }

  try {
    const result = await pool.query(
      `DELETE FROM group_members
       WHERE group_id = $1 AND user_id = $2
       RETURNING *`,
      [group_id, user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Membership not found" });
    }

    res.json({ message: "User removed from group" });
  } catch (err) {
    console.error("Error removing group member:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
