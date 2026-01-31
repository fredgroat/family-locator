// src/routes/system_jobs.ts
import { Router, Request, Response } from "express";
import { createJob } from "../services/systemJobService";
import { processNotificationQueue } from "../services/systemJobService";

const router = Router();

// ---------------------------------------------------------
// CREATE SYSTEM JOB (existing functionality)
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  const { job_type, details } = req.body;

  if (!job_type) {
    return res.status(400).json({ error: "job_type is required" });
  }

  try {
    const job = await createJob(job_type, details ?? null);
    res.status(201).json({ job });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// MANUAL TRIGGER: PROCESS NOTIFICATION QUEUE
// ---------------------------------------------------------
router.post("/run-notification-queue", async (_req: Request, res: Response) => {
  console.log("▶ Manual run: notification queue processor triggered");

  try {
    const result = await processNotificationQueue();
    res.status(200).json({
      status: "ok",
      processed: result.processed
    });
  } catch (err) {
    console.error("❌ Error running queue processor:", err);
    res.status(500).json({ error: "Queue processor failed" });
  }
});

export default router;
