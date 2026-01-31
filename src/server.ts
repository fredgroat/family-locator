import express from "express";
import cors from "cors";
import routes from "./routes";
import { processNotificationQueue } from "./services/systemJobService";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  console.log("Health check hit");
  res.json({ status: "ok" });
});

// Mount everything under /api
app.use("/api", routes);

app.listen(3000, () => {
  console.log("Server running on port 3000");

  // ---------------------------------------------------------
  // AUTOMATIC NOTIFICATION QUEUE PROCESSOR (every 5 seconds)
  // ---------------------------------------------------------
  setInterval(async () => {
    try {
      await processNotificationQueue();
    } catch (err) {
      console.error("❌ Automatic queue processor error:", err);
    }
  }, 5000);
});

export default app;
