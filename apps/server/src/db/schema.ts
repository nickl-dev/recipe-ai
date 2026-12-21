import {
  pgSchema,
  uuid,
  text,
  jsonb,
  timestamp,
  index,
  uniqueIndex
} from "drizzle-orm/pg-core";
import type { Recipe } from "@recipe/shared";

export const recipeAIApp = pgSchema("recipe_ai_app");

export const recipes = recipeAIApp
  .table(
    "recipes",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      userId: uuid("user_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
      title: text("title").notNull(),
      data: jsonb("data").$type<Recipe>().notNull(),
      contentHash: text("content_hash"),
      createdAt: timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow()
    },
    (t) => [
      index("recipes_user_created_idx").on(t.userId, t.createdAt.desc()),
      uniqueIndex("recipes_user_hash_idx").on(t.userId, t.contentHash)
    ]
  )
  .enableRLS();

export const users = recipeAIApp
  .table("users", {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    name: text("name"),
    avatarUrl: text("avatar_url"),
    passwordHash: text("password_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow()
  })
  .enableRLS();
