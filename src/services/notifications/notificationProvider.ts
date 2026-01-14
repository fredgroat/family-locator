// src/services/notifications/notificationProvider.ts

import { sendPushNotification } from "./firebasePush";
import { sendSmsNotification } from "./twilioSms";
import { sendEmailNotification } from "./emailProvider";

export type NotificationChannel = "push" | "sms" | "email";

export interface NotificationPayload {
  userId: number;
  deviceId: number;
  message: string;
  preferredChannel?: NotificationChannel;
  fallback?: NotificationChannel[];
}

// ---------------------------------------------------------
// MAIN NOTIFICATION PROVIDER
// ---------------------------------------------------------
export async function sendNotification(payload: NotificationPayload): Promise<boolean> {
  const channelsToTry: NotificationChannel[] = [];

  // 1. Preferred channel first
  if (payload.preferredChannel) {
    channelsToTry.push(payload.preferredChannel);
  }

  // 2. Then fallback channels
  if (payload.fallback) {
    channelsToTry.push(...payload.fallback);
  }

  // 3. Default order if nothing specified
  if (channelsToTry.length === 0) {
    channelsToTry.push("push", "sms", "email");
  }

  for (const channel of channelsToTry) {
    let success = false;

    try {
      if (channel === "push") {
        success = await sendPushNotification(payload);
      } else if (channel === "sms") {
        success = await sendSmsNotification(payload);
      } else if (channel === "email") {
        success = await sendEmailNotification(payload);
      }
    } catch (err) {
      console.error(`Error sending via ${channel}:`, err);
      success = false;
    }

    if (success) {
      console.log(`✔ Notification delivered via ${channel}`);
      return true;
    }
  }

  console.log("❌ All notification channels failed");
  return false;
}
