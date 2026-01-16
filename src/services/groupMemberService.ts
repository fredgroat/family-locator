// src/services/groupMemberService.ts
import pool from "../db";

export async function addMember(groupId: number, userId: number) {
  const result = await pool.query(
    `INSERT INTO group_members (group_id, user_id)
     VALUES ($1, $2)
     ON CONFLICT (group_id, user_id) DO NOTHING
     RETURNING *`,
    [groupId, userId]
  );

  return result.rows[0] ?? null; // null means conflict (already exists)
}

export async function getMembers(groupId: number) {
  const result = await pool.query(
    `SELECT gm.*, u.username, u.email
     FROM group_members gm
     JOIN users u ON gm.user_id = u.id
     WHERE gm.group_id = $1`,
    [groupId]
  );

  return result.rows;
}

export async function removeMember(groupId: number, userId: number) {
  const result = await pool.query(
    `DELETE FROM group_members
     WHERE group_id = $1 AND user_id = $2
     RETURNING *`,
    [groupId, userId]
  );

  return result.rows[0] ?? null;
}
