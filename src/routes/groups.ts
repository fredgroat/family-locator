import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// ---------------------------------------------------------
// CREATE GROUP
// ---------------------------------------------------------

router.post("/", async (req: Request, res: Response) => {
  const { name, description, owner_id } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Group name is required" });
  }

  if (!owner_id) {
    return res.status(400).json({ error: "owner_id is required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO groups (name, description, owner_id)
       VALUES ($1, $2, $3)
       RETURNING id, name, description, owner_id`,
      [name, description || "", owner_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});


// ---------------------------------------------------------
// GET ALL GROUPS   ← NEW SECTION
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  console.log(">>> GET /groups route LOADED");

  try {
    const result = await pool.query(
      `SELECT id, name, description
       FROM groups
       ORDER BY name ASC`
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});


// ---------------------------------------------------------
// GET GROUP BY ID
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, name, description
       FROM groups
       WHERE id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Group not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// UPDATE GROUP
// ---------------------------------------------------------
router.put("/:id", async (req: Request, res: Response) => {
  const { name, description } = req.body;

  if (!name && description === undefined) {
    return res.status(400).json({
      error: "At least one field (name or description) is required to update"
    });
  }

  try {
    const result = await pool.query(
      `UPDATE groups
       SET name = COALESCE($1, name),
           description = COALESCE($2, description)
       WHERE id = $3
       RETURNING id, name, description`,
      [
        name || null,
        description !== undefined ? description : null,
        req.params.id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Group not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// DELETE GROUP
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `DELETE FROM groups WHERE id = $1 RETURNING id`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Group not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
