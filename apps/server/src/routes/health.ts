import { Router } from "express";
import { db } from "../db/index.js";
import { sql } from "drizzle-orm";
import { users } from "../db/schema.js";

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

router.get("/keep-alive", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    await db.select().from(users).limit(1);
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
  } catch (error) {
    console.error("DB cron job failed:", error);
    res.status(500).json({ error: "Server error occured" });
  }
});

export default router;
