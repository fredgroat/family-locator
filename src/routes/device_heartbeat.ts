// src/routes/device_heartbeat.ts
import { Router, Request, Response } from "express";
import services from "../services";

const router = Router();

// ---------------------------------------------------------
// CREATE HEARTBEAT ENTRY
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /device-heartbeat hit");

  const { device_id, battery, signal_strength } = req.body;

  if (!device_id) {
    return res.status(400).json({ error: "device_id is required" });
  }

  try {
    const entry = await services.deviceHeartbeatService.createHeartbeat(
      Number(device_id),
      battery ?? null,
      signal_strength ?? null
    );

    res.status(201).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET HEARTBEAT LOG FOR A DEVICE
// ---------------------------------------------------------
router.get("/device/:device_id", async (req: Request, res: Response) => {
  const deviceId = Number(req.params.device_id);

  try {
    const logs = await services.deviceHeartbeatService.getHeartbeatLog(deviceId);
    res.status(200).json(logs);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
