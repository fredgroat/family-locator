// src/routes/deviceRoutes.ts
import { Router, Request, Response } from "express";
import services from "../services";

const router = Router();

// ---------------------------------------------------------
// CREATE DEVICE
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  const { user_id, device_token, platform } = req.body;

  if (!user_id || !device_token || !platform) {
    return res.status(400).json({
      error: "user_id, device_token, and platform are required"
    });
  }

  try {
    const device = await services.deviceService.createDevice(
      Number(user_id),
      device_token,
      platform
    );

    res.status(201).json(device);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET ALL DEVICES
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  try {
    const devices = await services.deviceService.getAllDevices();
    res.json(devices);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET DEVICE BY ID
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const device = await services.deviceService.getDeviceById(
      Number(req.params.id)
    );

    if (!device) {
      return res.status(404).json({ error: "Device not found" });
    }

    res.json(device);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// DELETE DEVICE
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const deleted = await services.deviceService.deleteDevice(
      Number(req.params.id)
    );

    if (!deleted) {
      return res.status(404).json({ error: "Device not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// ⭐ NEW — REGISTER DEVICE (Browser / External Token)
// ---------------------------------------------------------
router.post("/register", async (req: Request, res: Response) => {
  try {
    const { device_token } = req.body;

    if (!device_token) {
      return res.status(400).json({ error: "device_token is required" });
    }

    // Create or fetch device
    const device = await services.deviceService.registerDevice(device_token);

    // Fetch the associated user
    const user = await services.userService.getUserById(device.user_id);

    return res.json({
      deviceId: device.id,
      userId: device.user_id,
      displayName: user?.display_name || null,
      needsUserSetup: !user?.display_name
    });

  } catch (err) {
    console.error("❌ Device registration failed:", err);
    return res.status(500).json({ error: "Device registration failed" });
  }
});


export default router;
