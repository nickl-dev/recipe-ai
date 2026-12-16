import type { Request } from "express";

export const getUserId = (req: Request) =>
  (req.session as typeof req.session & { userId?: string }).userId;

export const setUserId = (req: Request, id: string) => {
  (req.session as typeof req.session & { userId?: string }).userId = id;
};
