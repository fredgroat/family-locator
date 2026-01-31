// src/routes/device_status.ts
import { Router, Request, Response } from "express";
import services from "../services";
import * as deviceStatusService from "../services/deviceStatusService";

const router = Router();

// ---------------------------------------------------------
// UPSERT DEVICE STATUS
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /device-status hit");

  const {
    device_id,
    last_latitude,
    last_longitude,
    last_battery,
    is_online
  } = req.body;

  if (!device_id) {
    return res.status(400).json({ error: "device_id is required" });
  }

  try {
    const entry = await services.deviceStatusService.upsertDeviceStatus(
      Number(device_id),
      last_latitude ?? null,
      last_longitude ?? null,
      last_battery ?? null,
      is_online ?? null
    );

    res.status(200).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET STATUS FOR A DEVICE
// ---------------------------------------------------------
router.get("/device/:device_id", async (req: Request, res: Response) => {
  const deviceId = Number(req.params.device_id);

  try {
    const entry = await services.deviceStatusService.getDeviceStatus(deviceId);

    if (!entry) {
      return res.status(404).json({ error: "Status not found" });
    }

    res.status(200).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Latest status for all devices belonging to a user
router.get("/user", async (req, res) => {
  try {
    const userId = Number(req.query.userId);
    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    const status = await deviceStatusService.getLatestStatusForUser(userId);
    res.json(status);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Latest status for a single device
router.get("/device/:deviceId", async (req, res) => {
  try {
    const deviceId = Number(req.params.deviceId);
    if (!deviceId) {
      return res.status(400).json({ error: "Invalid deviceId" });
    }

    const status = await deviceStatusService.getDeviceStatus(deviceId);
    res.json(status ?? {});
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Active devices for a user
router.get("/active", async (req, res) => {
  try {
    const userId = Number(req.query.userId);
    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    const devices = await deviceStatusService.getActiveDevicesForUser(userId);
    res.json(devices);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});


export default router;
