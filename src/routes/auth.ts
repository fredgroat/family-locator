import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import db from "../db";

const router = Router();

// Temporary in‑memory store (still here for now)
let users: {
  id: number;
  username: string;
  password: string;
  email?: string | null;
  mobile?: string | null;
}[] = [];

let nextId = 1;

// -------------------------------------------------------------
// POST /auth/register  (unchanged for now)
// -------------------------------------------------------------
router.post("/register", (req: Request, res: Response) => {
  console.log("▶ POST /auth/register hit");

  const { username, password, email, mobile } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      error: "username and password are required"
    });
  }

  if (!email && !mobile) {
    return res.status(400).json({
      error: "Either email or mobile is required"
    });
  }

  const newUser = {
    id: nextId++,
    username,
    password,
    email: email || null,
    mobile: mobile || null
  };

  users.push(newUser);

  res.status(201).json({ entry: newUser });
});

// -------------------------------------------------------------
// POST /auth/login  (REAL DB + JWT + correct password column)
// -------------------------------------------------------------
router.post("/login", async (req: Request, res: Response) => {
  console.log("▶ POST /auth/login hit");

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: "email and password are required"
    });
  }

  try {
    const result = await db.query(
      `SELECT id, email, password, is_admin
       FROM users
       WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = result.rows[0];

    // TEMPORARY: plaintext password check
    if (user.password !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        is_admin: user.is_admin
      },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    res.json({ token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});


export default router;
