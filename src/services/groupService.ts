// src/services/groupService.ts
import pool from "../db";

export default {
  // ---------------------------------------------------------
  // CREATE GROUP
  // ---------------------------------------------------------
  async createGroup(name: string, description: string, ownerId: number) {
    const result = await pool.query(
      `
      INSERT INTO groups (name, description, owner_id)
      VALUES ($1, $2, $3)
      RETURNING *
      `,
      [name, description, ownerId]
    );

    return result.rows[0];
  },

  // ---------------------------------------------------------
  // GET ALL GROUPS
  // ---------------------------------------------------------
  async getAllGroups() {
    const result = await pool.query(`SELECT * FROM groups ORDER BY id ASC`);
    return result.rows;
  },

  // ---------------------------------------------------------
  // GET GROUP BY ID
  // ---------------------------------------------------------
  async getGroupById(id: number) {
    const result = await pool.query(
      `SELECT * FROM groups WHERE id = $1`,
      [id]
    );

    return result.rows[0] || null;
  },

  // ---------------------------------------------------------
  // UPDATE GROUP
  // ---------------------------------------------------------
  async updateGroup(id: number, name: string | null, description: string | null) {
    const result = await pool.query(
      `
      UPDATE groups
      SET
        name = COALESCE($2, name),
        description = COALESCE($3, description)
      WHERE id = $1
      RETURNING *
      `,
      [id, name, description]
    );

    return result.rows[0] || null;
  },

  // ---------------------------------------------------------
  // DELETE GROUP
  // ---------------------------------------------------------
  async deleteGroup(id: number) {
    const result = await pool.query(
      `DELETE FROM groups WHERE id = $1 RETURNING *`,
      [id]
    );

    return result.rows[0] || null;
  },

  // ---------------------------------------------------------
  // GET MEMBERS OF A GROUP
  // ---------------------------------------------------------
  async getGroupMembers(groupId: number) {
    const result = await pool.query(
      `
      SELECT device_id
      FROM group_members
      WHERE group_id = $1
      `,
      [groupId]
    );

    return result.rows.map((row) => row.device_id);
  },

  // ---------------------------------------------------------
  // INVITE A DEVICE TO A GROUP
  // ---------------------------------------------------------
  async inviteToGroup(
    groupId: number,
    targetDeviceId: string,
    senderDeviceId: string
  ) {
    const result = await pool.query(
      `
      INSERT INTO group_invites (group_id, device_id, sender_device_id)
      VALUES ($1, $2, $3)
      RETURNING *
      `,
      [groupId, targetDeviceId, senderDeviceId]
    );

    return result.rows[0];
  }
};
