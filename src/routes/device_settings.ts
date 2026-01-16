// src/routes/device_settings.ts
import { Router, Request, Response } from "express";
import services from "../services";

const router = Router();

// ---------------------------------------------------------
// CREATE DEVICE SETTINGS
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /device-settings hit");

  const {
    device_id,
    location_interval_seconds,
    geofence_alerts_enabled,
    low_battery_threshold,
    privacy_mode
  } = req.body;

  if (!device_id) {
    return res.status(400).json({ error: "device_id is required" });
  }

  try {
    const entry = await services.deviceSettingsService.createSettings(
      Number(device_id),
      location_interval_seconds ?? null,
      geofence_alerts_enabled ?? null,
      low_battery_threshold ?? null,
      privacy_mode ?? null
    );

    res.status(201).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET ALL SETTINGS
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  try {
    const settings = await services.deviceSettingsService.getAllSettings();
    res.status(200).json(settings);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET SETTINGS FOR A DEVICE
// ---------------------------------------------------------
router.get("/device/:device_id", async (req: Request, res: Response) => {
  const deviceId = Number(req.params.device_id);

  try {
    const entry = await services.deviceSettingsService.getSettingsForDevice(deviceId);

    if (!entry) {
      return res.status(404).json({ error: "Settings not found" });
    }

    res.status(200).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// UPDATE SETTINGS
// ---------------------------------------------------------
router.put("/:device_id", async (req: Request, res: Response) => {
  const deviceId = Number(req.params.device_id);

  const {
    location_interval_seconds,
    geofence_alerts_enabled,
    low_battery_threshold,
    privacy_mode
  } = req.body;

  try {
    const entry = await services.deviceSettingsService.updateSettings(
      deviceId,
      location_interval_seconds ?? null,
      geofence_alerts_enabled ?? null,
      low_battery_threshold ?? null,
      privacy_mode ?? null
    );

    if (!entry) {
      return res.status(404).json({ error: "Settings not found" });
    }

    res.status(200).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// DELETE SETTINGS
// ---------------------------------------------------------
router.delete("/:device_id", async (req: Request, res: Response) => {
  const deviceId = Number(req.params.device_id);

  try {
    const entry = await services.deviceSettingsService.deleteSettings(deviceId);

    if (!entry) {
      return res.status(404).json({ error: "Settings not found" });
    }

    res.status(200).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
