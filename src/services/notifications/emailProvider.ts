// src/services/notifications/emailProvider.ts

import pool from "../../db";
import { NotificationPayload } from "./notificationProvider";
import sgMail from "@sendgrid/mail";

const SENDGRID_KEY = process.env.SENDGRID_KEY;
const EMAIL_FROM = process.env.EMAIL_FROM;

// ---------------------------------------------------------
// Get the user's email address
// ---------------------------------------------------------
async function getUserEmail(userId: number): Promise<string | null> {
  const result = await pool.query(
    `SELECT email
     FROM users
     WHERE id = $1
       AND email IS NOT NULL`,
    [userId]
  );

  if (result.rows.length === 0) return null;
  return result.rows[0].email;
}

// ---------------------------------------------------------
// Send email via SendGrid
// ---------------------------------------------------------
export async function sendEmailNotification(
  payload: NotificationPayload
): Promise<boolean> {
  try {
    if (!SENDGRID_KEY || !EMAIL_FROM) {
      console.error("❌ Missing SendGrid environment variables");
      return false;
    }

    const email = await getUserEmail(payload.userId);
    if (!email) {
      console.log("⚠ No email address for user:", payload.userId);
      return false;
    }

    sgMail.setApiKey(SENDGRID_KEY);

    const msg = {
      to: email,
      from: EMAIL_FROM,
      subject: "Alert Notification",
      text: payload.message,
      html: `<p>${payload.message}</p>`
    };

    await sgMail.send(msg);

    console.log("📧 Email delivered to:", email);
    return true;

  } catch (err) {
    console.error("❌ Email error:", err);
    return false;
  }
}
