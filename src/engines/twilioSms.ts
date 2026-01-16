// src/services/notifications/twilioSms.ts

import pool from "../../db";
import { NotificationPayload } from "./notificationProvider";
import twilio from "twilio";

const TWILIO_SID = process.env.TWILIO_SID;
const TWILIO_AUTH = process.env.TWILIO_AUTH;
const TWILIO_FROM = process.env.TWILIO_FROM;

// ---------------------------------------------------------
// Get the user's phone number
// ---------------------------------------------------------
async function getUserPhoneNumber(userId: number): Promise<string | null> {
  const result = await pool.query(
    `SELECT phone_number
     FROM users
     WHERE id = $1
       AND phone_number IS NOT NULL`,
    [userId]
  );

  if (result.rows.length === 0) return null;
  return result.rows[0].phone_number;
}

// ---------------------------------------------------------
// Send SMS via Twilio
// ---------------------------------------------------------
export async function sendSmsNotification(
  payload: NotificationPayload
): Promise<boolean> {
  try {
    if (!TWILIO_SID || !TWILIO_AUTH || !TWILIO_FROM) {
      console.error("❌ Missing Twilio environment variables");
      return false;
    }

    const phone = await getUserPhoneNumber(payload.userId);
    if (!phone) {
      console.log("⚠ No phone number for user:", payload.userId);
      return false;
    }

    const client = twilio(TWILIO_SID, TWILIO_AUTH);

    const message = await client.messages.create({
      body: payload.message,
      from: TWILIO_FROM,
      to: phone
    });

    console.log("📩 SMS delivered:", message.sid);
    return true;

  } catch (err) {
    console.error("❌ SMS error:", err);
    return false;
  }
}
