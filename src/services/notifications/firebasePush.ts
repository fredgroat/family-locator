// src/services/notifications/firebasePush.ts

import axios from "axios";
import pool from "../../db";
import { NotificationPayload } from "./notificationProvider";

const FCM_URL = "https://fcm.googleapis.com/fcm/send";
const FCM_SERVER_KEY = process.env.FCM_SERVER_KEY;

// ---------------------------------------------------------
// Get the user's device push token
// ---------------------------------------------------------
async function getDevicePushToken(userId: number): Promise<string | null> {
  const result = await pool.query(
    `SELECT push_token
     FROM user_devices
     WHERE user_id = $1
       AND push_token IS NOT NULL
     ORDER BY updated_at DESC
     LIMIT 1`,
    [userId]
  );

  if (result.rows.length === 0) return null;
  return result.rows[0].push_token;
}

// ---------------------------------------------------------
// Send push notification via Firebase Cloud Messaging
// ---------------------------------------------------------
export async function sendPushNotification(
  payload: NotificationPayload
): Promise<boolean> {
  try {
    if (!FCM_SERVER_KEY) {
      console.error("❌ Missing FCM_SERVER_KEY in environment");
      return false;
    }

    const token = await getDevicePushToken(payload.userId);
    if (!token) {
      console.log("⚠ No push token for user:", payload.userId);
      return false;
    }

    const body = {
      to: token,
      notification: {
        title: "Alert",
        body: payload.message,
        sound: "default"
      },
      data: {
        deviceId: payload.deviceId.toString(),
        message: payload.message
      }
    };

    const response = await axios.post(FCM_URL, body, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `key=${FCM_SERVER_KEY}`
      }
    });

    if (response.data.success === 1) {
      console.log("📲 Push delivered to token:", token);
      return true;
    }

    console.log("❌ Push failed:", response.data);
    return false;

  } catch (err) {
    console.error("❌ Push error:", err);
    return false;
  }
}
