import express from "express";
import cors from "cors";
import healthRoutes from "./routes/health";

const app = express();
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
  })
);
app.use(express.json());
app.set("trust proxy", true);
// app.use(sessionMiddleware);
app.use("/api/health", healthRoutes);

export default app;
