import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  console.log("Health route hit"); 
  res.json({ status: "ok", timestamp: new Date().toISOString() }); 
});

export default router;
