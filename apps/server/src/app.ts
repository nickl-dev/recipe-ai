import express from "express";
import cors from "cors";
import healthRoutes from "./routes/health";
import recipeRoutes from "./routes/recipes";
import { sessionMiddleware } from "./config/session";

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
app.use("/api/recipes", recipeRoutes);

export default app;
