import { sessionMiddleware } from "./config/session";
import authRoutes from "./routes/auth";
import cors from "cors";
import express from "express";
import healthRoutes from "./routes/health";
import recipeRoutes from "./routes/recipes";
import profileRoutes from "./routes/profile";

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
app.use(sessionMiddleware);
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/profile", profileRoutes);

export default app;
