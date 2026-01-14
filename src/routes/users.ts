import { Router, Request, Response } from "express";
import pool from "../db";

console.log(">>> users.ts LOADED");

const router = Router();

// ---------------------------------------------------------
// CREATE USER
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  const { username, email } = req.body;

  if (!username || !email) {
    return res.status(400).json({ error: "username and email are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO users (username, email)
       VALUES ($1, $2)
       RETURNING id, username, email`,
      [username, email]
    );

    console.log("▶ POST /users hit");
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET ALL USERS
// ---------------------------------------------------------
router.get("/", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, username, email FROM users ORDER BY id ASC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});


// ---------------------------------------------------------
// GET USER BY ID
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, username, email FROM users WHERE id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// UPDATE USER
// ---------------------------------------------------------
router.put("/:id", async (req: Request, res: Response) => {
  const { username, email } = req.body;

  if (!username && !email) {
    return res.status(400).json({ error: "username or email required to update" });
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET username = COALESCE($1, username),
           email = COALESCE($2, email)
       WHERE id = $3
       RETURNING id, username, email`,
      [username || null, email || null, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// DELETE USER
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `DELETE FROM users WHERE id = $1 RETURNING id`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
