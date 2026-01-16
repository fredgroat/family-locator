// src/routes/locations.ts
import { Router, Request, Response } from "express";
import services from "../services";

const router = Router();

// ---------------------------------------------------------
// POST /locations  (ingest a new device location)
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  const { device_id, latitude, longitude } = req.body;

  if (!device_id || !latitude || !longitude) {
    return res.status(400).json({
      error: "device_id, latitude, longitude required"
    });
  }

  try {
    const location =
      await services.locationService.createLocationWithEngines(
        Number(device_id),
        Number(latitude),
        Number(longitude)
      );

    res.status(201).json(location);
  } catch (err) {
    console.error("DB/engine error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET /locations  (get all locations)
// ---------------------------------------------------------
router.get("/", async (req: Request, res: Response) => {
  try {
    const locations = await services.locationService.getAllLocations();
    res.json(locations);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET /locations/:id  (get a single location by ID)
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const location = await services.locationService.getLocationById(
      Number(id)
    );

    if (!location) {
      return res.status(404).json({ error: "Location not found" });
    }

    res.json(location);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// DELETE /locations/:id  (delete a location)
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const deleted = await services.locationService.deleteLocationById(
      Number(id)
    );

    if (!deleted) {
      return res.status(404).json({ error: "Location not found" });
    }

    res.json({ success: true, deleted_id: id });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET /locations/user/:id  (all locations for a user)
// ---------------------------------------------------------
router.get("/user/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const locations =
      await services.locationService.getLocationsForUser(
        Number(id)
      );
    res.json(locations);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET /locations/latest?userId=1
// ---------------------------------------------------------
router.get("/latest", async (req: Request, res: Response) => {
  const userId = req.query.userId;

  if (!userId) {
    return res.status(400).json({ error: "userId query param required" });
  }

  try {
    const location =
      await services.locationService.getLatestLocationForUser(
        Number(userId)
      );

    if (!location) {
      return res.status(404).json({ error: "No locations found" });
    }

    res.json(location);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ---------------------------------------------------------
// GET /locations/history?userId=1
// ---------------------------------------------------------
router.get("/history", async (req: Request, res: Response) => {
  const userId = req.query.userId;

  if (!userId) {
    return res.status(400).json({ error: "userId query param required" });
  }

  try {
    const locations =
      await services.locationService.getLocationHistoryForUser(
        Number(userId)
      );

    res.json(locations);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
