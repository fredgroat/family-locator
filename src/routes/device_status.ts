// src/routes/device_status.ts
import { Router, Request, Response } from "express";
import services from "../services";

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

export default router;
