import "dotenv/config";
import Groq from "groq-sdk";

export const groq = new Groq(); // reads GROQ_API_KEY
export const MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-120b";
