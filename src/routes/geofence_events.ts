// src/routes/geofence_events.ts
import { Router, Request, Response } from "express";
import services from "../services";

const router = Router();

// ---------------------------------------------------------
// CREATE GEOFENCE EVENT
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /geofence-events hit");

  const { geofence_id, device_id, event_type } = req.body;

  if (!geofence_id || !device_id || !event_type) {
    return res.status(400).json({
      error: "geofence_id, device_id, and event_type are required"
    });
  }

  if (!["enter", "exit"].includes(event_type)) {
    return res.status(400).json({
      error: "event_type must be 'enter' or 'exit'"
    });
  }

  try {
    const entry = await services.geofenceEventService.createEvent(
      Number(geofence_id),
      Number(device_id),
      event_type
    );

    res.status(201).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET ALL EVENTS
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  try {
    const events = await services.geofenceEventService.getAllEvents();
    res.status(200).json(events);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET SINGLE EVENT
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const entry = await services.geofenceEventService.getEventById(id);

    if (!entry) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.status(200).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET EVENTS BY GEOFENCE
// ---------------------------------------------------------
router.get("/geofence/:geofence_id", async (req: Request, res: Response) => {
  const geofenceId = Number(req.params.geofence_id);

  try {
    const events = await services.geofenceEventService.getEventsByGeofence(
      geofenceId
    );

    res.status(200).json(events);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET EVENTS BY DEVICE
// ---------------------------------------------------------
router.get("/device/:device_id", async (req: Request, res: Response) => {
  const deviceId = Number(req.params.device_id);

  try {
    const events = await services.geofenceEventService.getEventsByDevice(
      deviceId
    );

    res.status(200).json(events);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// DELETE EVENT
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const entry = await services.geofenceEventService.deleteEvent(id);

    if (!entry) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.status(200).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
