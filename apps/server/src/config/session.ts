import { pool } from "../db/index.js";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";

export const isProduction = process.env.NODE_ENV === "production";
const isTest = process.env.NODE_ENV === "test";
const sessionSecret = process.env.SESSION_SECRET;
const PgStore = connectPgSimple(session);

if (!sessionSecret || sessionSecret.length < 32) {
  throw new Error("SESSION_SECRET must be at least 32 characters long");
}

export const sessionMiddleware = session({
  store: isTest
    ? undefined
    : new PgStore({
        pool,
        schemaName: "recipe_ai_app",
        tableName: "user_sessions",
        createTableIfMissing: true
      }),
  name: "auth.sid",
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false, // Only save sessions when modified (e.g., on login)
  cookie: {
    httpOnly: true, // Prevents client-side JS from reading the cookie
    secure: isProduction, // Set to true in production (requires HTTPS)
    sameSite: "lax", // Protects against basic CSRF
    maxAge: 1000 * 60 * 60 * 24 // 1 day
  }
});

console.log({
  session_store: isTest ? "memory" : "postgres",
  node_env: process.env.NODE_ENV
});
