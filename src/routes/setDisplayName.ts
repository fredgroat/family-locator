import express from "express";
import pool from "../db";

const router = express.Router();

// POST /api/setDisplayName
router.post("/", async (req, res) => {
  const { userId, displayName } = req.body;

  if (!displayName) {
    return res.status(400).json({ error: "displayName is required" });
  }

  try {
    await pool.query(
      "UPDATE users SET display_name = $1 WHERE id = $2",
      [displayName, userId]
    );

    return res.json({
      status: "ok",
      userId,
      displayName
    });
  } catch (err) {
    console.error("setDisplayName error:", err);
    return res.status(500).json({ error: "internal server error" });
  }
});

export default router;
