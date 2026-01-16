// src/routes/geofences.ts
import { Router, Request, Response } from "express";
import services from "../services";

const router = Router();

// ---------------------------------------------------------
// CREATE GEOFENCE
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  console.log("▶ POST /geofences hit");

  const { user_id, group_id, name, latitude, longitude, radius_meters } = req.body;

  if (!user_id || !name || latitude === undefined || longitude === undefined || !radius_meters) {
    return res.status(400).json({
      error: "user_id, name, latitude, longitude, and radius_meters are required"
    });
  }

  try {
    const entry = await services.geofenceService.createGeofence(
      Number(user_id),
      group_id ?? null,
      name,
      latitude,
      longitude,
      radius_meters
    );

    res.status(201).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET ALL GEOFENCES
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  try {
    const geofences = await services.geofenceService.getAllGeofences();
    res.status(200).json(geofences);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET SINGLE GEOFENCE
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const entry = await services.geofenceService.getGeofenceById(id);

    if (!entry) {
      return res.status(404).json({ error: "Geofence not found" });
    }

    res.status(200).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// UPDATE GEOFENCE
// ---------------------------------------------------------
router.put("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const { user_id, group_id, name, latitude, longitude, radius_meters } = req.body;

  if (
    user_id === undefined &&
    group_id === undefined &&
    name === undefined &&
    latitude === undefined &&
    longitude === undefined &&
    radius_meters === undefined
  ) {
    return res.status(400).json({
      error: "At least one field is required to update"
    });
  }

  try {
    const entry = await services.geofenceService.updateGeofence(
      id,
      user_id ?? null,
      group_id ?? null,
      name ?? null,
      latitude ?? null,
      longitude ?? null,
      radius_meters ?? null
    );

    if (!entry) {
      return res.status(404).json({ error: "Geofence not found" });
    }

    res.status(200).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// DELETE GEOFENCE
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const entry = await services.geofenceService.deleteGeofence(id);

    if (!entry) {
      return res.status(404).json({ error: "Geofence not found" });
    }

    res.status(200).json({ entry });
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
