import express from "express";

import locations from "./locations";
import browserDevices from "./browserDevices";

import deviceRoutes from "./deviceRoutes";
import deviceStatusRoutes from "./device_status";
import deviceHeartbeat from "./device_heartbeat";
import deviceSettings from "./device_settings";

import geofences from "./geofences";
import geofenceEvents from "./geofence_events";

import alertEvents from "./alert_events";
import alertTriggers from "./alert_triggers";

import notifications from "./notifications";
import notificationQueue from "./notification_queue";
import notificationHistory from "./notification_history";

import groups from "./groups";              // ⭐ NEW groups subsystem

import messages from "./messages";

import users from "./users";
import auth from "./auth";

import systemJobs from "./system_jobs";
import health from "./health";


// ⭐ NEW — Identity‑aware registration route
import identityRoute from "./identity"; // <-- ADD THIS
import registerRoute from "./register"; // <-- ADD THIS
import setDisplayName from "./setDisplayName";

const router = express.Router();

router.use("/locations", locations);
router.use("/browser-devices", browserDevices);

// ⭐ IMPORTANT: mount identity registration BEFORE /devices
router.use("/identity", identityRoute);
router.use("/register", registerRoute);
router.use("/setDisplayName", setDisplayName);

router.use("/devices", deviceRoutes);
router.use("/device-status", deviceStatusRoutes);
router.use("/device-heartbeat", deviceHeartbeat);
router.use("/device-settings", deviceSettings);

router.use("/geofences", geofences);
router.use("/geofence-events", geofenceEvents);

router.use("/alert-events", alertEvents);
router.use("/alert-triggers", alertTriggers);

router.use("/notifications", notifications);
router.use("/notification-queue", notificationQueue);
router.use("/notification-history", notificationHistory);

router.use("/groups", groups);             // ⭐ Correct mount point

router.use("/messages", messages);

router.use("/users", users);
router.use("/auth", auth);

router.use("/system-jobs", systemJobs);
router.use("/health", health);

export default router;
