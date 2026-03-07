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

import groups from "./groups";

import messages from "./messages";

import users from "./users";
import auth from "./auth";

import adminRoutes from "./admin";

import systemJobs from "./system_jobs";
import health from "./health";

// ⭐ NEW — Identity‑aware registration routes
import identityRoute from "./identity";
import registerRoute from "./register";
import setDisplayName from "./setDisplayName";

// ⭐ NEW — FIX: mount location history routes
import locationHistory from "./location_history";

const router = express.Router();

router.use("/locations", locations);
router.use("/browser-devices", browserDevices);

// Identity & registration
router.use("/identity", identityRoute);
router.use("/register", registerRoute);
router.use("/setDisplayName", setDisplayName);

// Devices
router.use("/devices", deviceRoutes);
router.use("/device-status", deviceStatusRoutes);
router.use("/device-heartbeat", deviceHeartbeat);
router.use("/device-settings", deviceSettings);

// Geofencing
router.use("/geofences", geofences);
router.use("/geofence-events", geofenceEvents);

// Alerts
router.use("/alert-events", alertEvents);
router.use("/alert-triggers", alertTriggers);

// Notifications
router.use("/notifications", notifications);
router.use("/notification-queue", notificationQueue);
router.use("/notification-history", notificationHistory);

// Groups
router.use("/groups", groups);

// Messages
router.use("/messages", messages);

// Users & Auth
router.use("/users", users);
router.use("/auth", auth);

// ⭐ FIXED — Location History (was missing)
router.use("/location-history", locationHistory);

// Admin subsystem
router.use("/admin", adminRoutes);

// System jobs & health
router.use("/system-jobs", systemJobs);
router.use("/health", health);

export default router;
