import { Router, Request, Response } from "express";

const router = Router();

// Temporary in‑memory store (replace with DB later)
let users: {
  id: number;
  username: string;
  password: string;
  email?: string | null;
  mobile?: string | null;
}[] = [];

let nextId = 1;

// ✅ REGISTER (POST /auth/register)
router.post("/register", (req: Request, res: Response) => {
  console.log("▶ POST /auth/register hit");

  const { username, password, email, mobile } = req.body;

  // Required fields
  if (!username || !password) {
    return res.status(400).json({
      error: "username and password are required"
    });
  }

  // Must provide at least one contact method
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

// ✅ LOGIN (POST /auth/login)
router.post("/login", (req: Request, res: Response) => {
  console.log("▶ POST /auth/login hit");

  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      error: "username and password are required"
    });
  }

  const user = users.find(
    u => u.username === username && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  res.status(200).json({ entry: user });
});

export default router;
