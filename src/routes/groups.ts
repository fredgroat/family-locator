// src/routes/groups.ts
import { Router, Request, Response } from "express";
import services from "../services";

const router = Router();

// ---------------------------------------------------------
// CREATE GROUP
// ---------------------------------------------------------
router.post("/", async (req: Request, res: Response) => {
  const { name, description, owner_id } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Group name is required" });
  }

  if (!owner_id) {
    return res.status(400).json({ error: "owner_id is required" });
  }

  try {
    const entry = await services.groupService.createGroup(
      name,
      description || "",
      Number(owner_id)
    );

    res.status(201).json(entry);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET ALL GROUPS
// ---------------------------------------------------------
router.get("/", async (_req: Request, res: Response) => {
  console.log(">>> GET /groups route LOADED");

  try {
    const groups = await services.groupService.getAllGroups();
    res.status(200).json(groups);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// GET GROUP BY ID
// ---------------------------------------------------------
router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const entry = await services.groupService.getGroupById(id);

    if (!entry) {
      return res.status(404).json({ error: "Group not found" });
    }

    res.json(entry);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// UPDATE GROUP
// ---------------------------------------------------------
router.put("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { name, description } = req.body;

  if (!name && description === undefined) {
    return res.status(400).json({
      error: "At least one field (name or description) is required to update"
    });
  }

  try {
    const entry = await services.groupService.updateGroup(
      id,
      name ?? null,
      description ?? null
    );

    if (!entry) {
      return res.status(404).json({ error: "Group not found" });
    }

    res.json(entry);
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------
// DELETE GROUP
// ---------------------------------------------------------
router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const entry = await services.groupService.deleteGroup(id);

    if (!entry) {
      return res.status(404).json({ error: "Group not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error("Service error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
