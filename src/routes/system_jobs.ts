import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

// ---------------------------------------------------------
// CREATE JOB
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /system-jobs hit");

  const { job_type, details } = req.body;

  if (!job_type) {
    return res.status(400).json({ error: "job_type is required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO system_jobs (job_type, details)
       VALUES ($1, $2)
       RETURNING *`,
      [job_type, details ?? null]
    );

    res.status(201).json({ entry: result.rows[0] });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
export default router;
