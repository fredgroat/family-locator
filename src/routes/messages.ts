import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// ---------------------------------------------------------
// CREATE MESSAGE
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /messages hit");

  const { group_id, user_id, content } = req.body;

  if (!group_id || !user_id || !content) {
    return res.status(400).json({
      error: "group_id, user_id, and content are required"
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO messages (group_id, user_id, content)
       VALUES ($1, $2, $3)
       RETURNING id, group_id, user_id, content, created_at`,
      [group_id, user_id, content]
    );

    res.status(201).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// READ ALL MESSAGES
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, group_id, user_id, content, created_at
       FROM messages
       ORDER BY created_at ASC`
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// READ ONE MESSAGE
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  const id = req.params.id; // UUID, not number

  try {
    const result = await pool.query(
      `SELECT id, group_id, user_id, content, created_at
       FROM messages
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Message not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// UPDATE MESSAGE
// ---------------------------------------------------------
router.put("/:id", async (req: Request, res: Response) => {
  const id = req.params.id; // UUID
  const { group_id, user_id, content } = req.body;

  if (
    group_id === undefined &&
    user_id === undefined &&
    content === undefined
  ) {
    return res.status(400).json({
      error: "At least one field (group_id, user_id, content) is required to update"
    });
  }

  try {
    const result = await pool.query(
      `UPDATE messages
       SET group_id = COALESCE($1, group_id),
           user_id = COALESCE($2, user_id),
           content = COALESCE($3, content)
       WHERE id = $4
       RETURNING id, group_id, user_id, content, created_at`,
      [
        group_id ?? null,
        user_id ?? null,
        content ?? null,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Message not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// DELETE MESSAGE
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  const id = req.params.id; // UUID

  try {
    const result = await pool.query(
      `DELETE FROM messages
       WHERE id = $1
       RETURNING id, group_id, user_id, content, created_at`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Message not found" });
    }

    res.status(200).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
