import { db } from "../db/index.js";
import { eq } from "drizzle-orm";
import { Router } from "express";
import { supabase } from "../lib/supabase.js";
import { users } from "../db/schema.js";
import { getUserId } from "../lib/session.js";
import multer from "multer";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB
});

router.patch("/", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Not authorized" });
  const name = req.body.name.trim().toLowerCase().slice(0, 50);
  if (!name) return res.status(400).json({ error: "No name provided" });

  try {
    const [updatedUser] = await db
      .update(users)
      .set({ name })
      .where(eq(users.id, userId))
      .returning({ name: users.name });

    res.status(200).json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: "Server error occured" });
  }
});

router.post("/avatar", upload.single("avatar"), async (req, res) => {
  try {
    const { file } = req;
    if (!file || !file.mimetype.startsWith("image/"))
      return res.status(400).json({ error: "Upload an image" });

    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Not authorized" });
    const path = `${userId}/${Date.now()}`;

    const { error } = await supabase.storage
      .from("avatars_recipe_ai_app")
      .upload(path, file.buffer, { contentType: file.mimetype });
    if (error) return res.status(500).json({ error: error.message });

    const { data } = supabase.storage
      .from("avatars_recipe_ai_app")
      .getPublicUrl(path);
    const avatarUrl = `${data.publicUrl}?v=${Date.now()}`;
    await db.update(users).set({ avatarUrl }).where(eq(users.id, userId));

    res.json({ avatar_url: data.publicUrl });
  } catch (error) {
    res.status(500).json({ error: "Server error occured" });
  }
});

router.delete("/", async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: "Not authorized" });

    const { data: files } = await supabase.storage
      .from("avatars_recipe_ai_app")
      .list(userId);
    if (files?.length) {
      await supabase.storage
        .from("avatars_recipe_ai_app")
        .remove(files.map((f) => `${userId}/${f.name}`));
    }

    await db.delete(users).where(eq(users.id, userId));

    req.session.destroy((error) => {
      if (error)
        return res
          .status(500)
          .json({ error: "Error occured during account deletion" });
      res.clearCookie("auth.sid");
      res.status(200).json({ message: "Deleted account" });
    });
  } catch (error) {
    res.status(500).json({ error: "Error occured during account deletion" });
  }
});

export default router;
