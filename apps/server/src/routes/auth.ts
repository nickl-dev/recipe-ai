import { db } from "../db/index.js";
import { eq } from "drizzle-orm";
import { getUserId, setUserId } from "../lib/session.js";
import { isValidEmail, isValidPassword } from "../utils/validation.js";
import { Router } from "express";
import { toPublicUser } from "../utils/public.js";
import { users } from "../db/schema.js";
import bcrypt from "bcrypt";

const router = Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(401).json({ error: "Email and password are required" });

  if (!isValidEmail(email) || !isValidPassword(password))
    return res.status(401).json({ error: "Invalid credentials" });

  const [user] = await db.select().from(users).where(eq(users.email, email));
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  setUserId(req, user.id);

  req.session.save((error) => {
    if (error) res.status(500).json({ error: "Session error" });
    res.status(200).json(toPublicUser(user));
  });
});

router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(401).json({ error: "Email and password are required" });

  if (!isValidEmail(email) || !isValidPassword(password))
    return res.status(401).json({ error: "Invalid credentials" });

  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, email));

  if (existing) return res.status(409).json({ error: "Email already in use" });

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const [user] = await db
      .insert(users)
      .values({ email, passwordHash })
      .returning();
    setUserId(req, user.id);

    req.session.save((error) => {
      if (error) return res.status(500).json({ error: "Session error" });
      res.status(200).json(toPublicUser(user));
    });
  } catch (error) {
    res.status(500).json({ error: "Server error occured during registration" });
  }
});

router.get("/me", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Not authorized" });

  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) return res.status(401).json({ error: "Not authorized" });
  res.status(200).json(toPublicUser(user));
});

router.post("/logout", async (req, res) => {
  req.session.destroy((error) => {
    if (error)
      return res.status(500).json({ error: "Error occured during logout" });
    res.clearCookie("auth.sid");
    res.status(200).json({ message: "Logged out" });
  });
});

export default router;
