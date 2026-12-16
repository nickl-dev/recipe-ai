import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "./index";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export function useUser() {
  const user = useAppSelector((s) => s.auth.user);
  if (!user) throw new Error("useUser must be used inside ProtectedRoute");
  return user;
}
