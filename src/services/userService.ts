// src/services/userService.ts
import pool from "../db";

// ---------------------------------------------------------
// CREATE USER
// ---------------------------------------------------------
export async function createUser(username: string, email: string) {
  const result = await pool.query(
    `INSERT INTO users (username, email)
     VALUES ($1, $2)
     RETURNING id, username, email`,
    [username, email]
  );

  return result.rows[0];
}

// ---------------------------------------------------------
// GET ALL USERS
// ---------------------------------------------------------
export async function getAllUsers() {
  const result = await pool.query(
    `SELECT id, username, email
     FROM users
     ORDER BY id ASC`
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET USER BY ID
// ---------------------------------------------------------
export async function getUserById(id: number) {
  const result = await pool.query(
    `SELECT id, username, email
     FROM users
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// UPDATE USER
// ---------------------------------------------------------
export async function updateUser(
  id: number,
  username: string | null,
  email: string | null
) {
  const result = await pool.query(
    `UPDATE users
     SET username = COALESCE($1, username),
         email = COALESCE($2, email)
     WHERE id = $3
     RETURNING id, username, email`,
    [username, email, id]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// DELETE USER
// ---------------------------------------------------------
export async function deleteUser(id: number) {
  const result = await pool.query(
    `DELETE FROM users
     WHERE id = $1
     RETURNING id`,
    [id]
  );

  return result.rows[0] ?? null;
}
