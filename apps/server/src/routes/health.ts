import { Router } from "express";
import { db } from "../db";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    await db.execute(sql`SELECT 1`);
    res.status(200).json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("DB health check failed:", error);
    res.status(500).json({ status: "error", database: "unavailable" });
  }
});

export default router;
