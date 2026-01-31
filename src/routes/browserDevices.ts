// src/routes/browserDevices.ts
import { Router, Request, Response } from "express";
import services from "../services";

const router = Router();



/**
 * Register a browser device
 */
router.post("/register", async (req: Request, res: Response) => {
  console.log("▶ POST /browser-devices/register hit", req.body);

  const { deviceId, platform = "browser" } = req.body;

  if (!deviceId) {
    return res.status(400).json({ error: "deviceId is required" });
  }

  try {
    const device = await services.browserDeviceService.register(deviceId, platform);
    res.json(device);
  } catch (err) {
    console.error("Browser device registration error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Get a browser device by ID
 */
router.get("/:deviceId", async (req: Request, res: Response) => {
  const { deviceId } = req.params;

  try {
    const device = await services.browserDeviceService.get(deviceId);

    if (!device) {
      return res.status(404).json({ error: "Device not found" });
    }

    res.json(device);
  } catch (err) {
    console.error("Browser device lookup error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
