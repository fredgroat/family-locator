// src/services/messageService.ts
import pool from "../db";

// ---------------------------------------------------------
// CREATE MESSAGE
// ---------------------------------------------------------
export async function createMessage(
  groupId: number,
  userId: number,
  content: string
) {
  const result = await pool.query(
    `INSERT INTO messages (group_id, user_id, content)
     VALUES ($1, $2, $3)
     RETURNING id, group_id, user_id, content, created_at`,
    [groupId, userId, content]
  );

  return result.rows[0];
}

// ---------------------------------------------------------
// GET ALL MESSAGES
// ---------------------------------------------------------
export async function getAllMessages() {
  const result = await pool.query(
    `SELECT id, group_id, user_id, content, created_at
     FROM messages
     ORDER BY created_at ASC`
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET SINGLE MESSAGE
// ---------------------------------------------------------
export async function getMessageById(id: string) {
  const result = await pool.query(
    `SELECT id, group_id, user_id, content, created_at
     FROM messages
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// UPDATE MESSAGE
// ---------------------------------------------------------
export async function updateMessage(
  id: string,
  groupId: number | null,
  userId: number | null,
  content: string | null
) {
  const result = await pool.query(
    `UPDATE messages
     SET group_id = COALESCE($1, group_id),
         user_id = COALESCE($2, user_id),
         content = COALESCE($3, content)
     WHERE id = $4
     RETURNING id, group_id, user_id, content, created_at`,
    [groupId, userId, content, id]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// DELETE MESSAGE
// ---------------------------------------------------------
export async function deleteMessage(id: string) {
  const result = await pool.query(
    `DELETE FROM messages
     WHERE id = $1
     RETURNING id, group_id, user_id, content, created_at`,
    [id]
  );

  return result.rows[0] ?? null;
}
