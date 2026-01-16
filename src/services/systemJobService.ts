// src/services/systemJobService.ts
import pool from "../db";

// ---------------------------------------------------------
// CREATE SYSTEM JOB
// ---------------------------------------------------------
export async function createJob(
  jobType: string,
  details: string | null
) {
  const result = await pool.query(
    `INSERT INTO system_jobs (job_type, details)
     VALUES ($1, $2)
     RETURNING *`,
    [jobType, details]
  );

  return result.rows[0];
}
