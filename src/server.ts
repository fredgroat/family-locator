import express from "express";
import routes from "./routes";

const app = express();

app.use(express.json());
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});


// Mount everything under /api
app.use("/api", routes);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
export default app;
