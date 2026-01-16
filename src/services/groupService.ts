// src/services/groupService.ts
import pool from "../db";

export async function createGroup(
  name: string,
  description: string,
  ownerId: number
) {
  const result = await pool.query(
    `INSERT INTO groups (name, description, owner_id)
     VALUES ($1, $2, $3)
     RETURNING id, name, description, owner_id`,
    [name, description, ownerId]
  );

  return result.rows[0];
}

export async function getAllGroups() {
  const result = await pool.query(
    `SELECT id, name, description
     FROM groups
     ORDER BY name ASC`
  );

  return result.rows;
}

export async function getGroupById(id: number) {
  const result = await pool.query(
    `SELECT id, name, description
     FROM groups
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

export async function updateGroup(
  id: number,
  name: string | null,
  description: string | null
) {
  const result = await pool.query(
    `UPDATE groups
     SET name = COALESCE($1, name),
         description = COALESCE($2, description)
     WHERE id = $3
     RETURNING id, name, description`,
    [name, description, id]
  );

  return result.rows[0] ?? null;
}

export async function deleteGroup(id: number) {
  const result = await pool.query(
    `DELETE FROM groups
     WHERE id = $1
     RETURNING id`,
    [id]
  );

  return result.rows[0] ?? null;
}
