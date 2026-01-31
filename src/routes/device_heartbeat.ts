import { Router, Request, Response } from "express";
import * as deviceHeartbeatService from "../services/deviceHeartbeatService";

const router = Router();

// ---------------------------------------------------------
// POST /device-heartbeat
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  const { device_id, battery } = req.body;

  if (!device_id || battery === undefined) {
    return res.status(400).json({
      error: "device_id and battery are required"
    });
  }

  try {
    await deviceHeartbeatService.recordHeartbeat(device_id, battery);
    res.status(201).json({ status: "heartbeat recorded" });
  } catch (err) {
    console.error("Heartbeat service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});


export default router;
