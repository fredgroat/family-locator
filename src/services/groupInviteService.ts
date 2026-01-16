import pool from "../db";
import crypto from "crypto";

function generateToken() {
  return crypto.randomBytes(24).toString("hex");
}

// ---------------------------------------------------------
// CREATE INVITE
// ---------------------------------------------------------
export async function createInvite(
  groupId: number,
  inviterId: number,
  inviteeEmail: string | null,
  inviteeMobile: string | null
) {
  const token = generateToken();

  const result = await pool.query(
    `INSERT INTO group_invites (group_id, inviter_id, invitee_email, invitee_mobile, token)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [groupId, inviterId, inviteeEmail, inviteeMobile, token]
  );

  return result.rows[0];
}

// ---------------------------------------------------------
// GET INVITES FOR A GROUP
// ---------------------------------------------------------
export async function getInvitesForGroup(groupId: number) {
  const result = await pool.query(
    `SELECT *
     FROM group_invites
     WHERE group_id = $1
     ORDER BY created_at DESC`,
    [groupId]
  );

  return result.rows;
}

// ---------------------------------------------------------
// GET INVITE BY TOKEN
// ---------------------------------------------------------
export async function getInviteByToken(token: string) {
  const result = await pool.query(
    `SELECT *
     FROM group_invites
     WHERE token = $1`,
    [token]
  );

  return result.rows[0] ?? null;
}

// ---------------------------------------------------------
// ACCEPT INVITE
// ---------------------------------------------------------
export async function acceptInvite(token: string, userId: number) {
  const invite = await getInviteByToken(token);
  if (!invite) return null;

  await pool.query(
    `UPDATE group_invites
     SET status = 'accepted', updated_at = NOW()
     WHERE token = $1`,
    [token]
  );

  return invite;
}

// ---------------------------------------------------------
// DECLINE INVITE
// ---------------------------------------------------------
export async function declineInvite(token: string) {
  const invite = await getInviteByToken(token);
  if (!invite) return null;

  await pool.query(
    `UPDATE group_invites
     SET status = 'declined', updated_at = NOW()
     WHERE token = $1`,
    [token]
  );

  return invite;
}

// ---------------------------------------------------------
// DELETE INVITE
// ---------------------------------------------------------
export async function deleteInvite(id: number) {
  const result = await pool.query(
    `DELETE FROM group_invites
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0] ?? null;
}

