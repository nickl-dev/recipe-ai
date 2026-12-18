import { configureStore, combineReducers } from "@reduxjs/toolkit";
import auth from "@/features/auth.slice";
import theme from "@/features/theme.slice";
import recipes from "@/features/recipes.slice";
import { CURRENT_KEY } from "@/features/recipes.slice";

const rootReducer = combineReducers({ auth, theme, recipes });

export const setupStore = (
  preloadedState?: Partial<ReturnType<typeof rootReducer>>
) => {
  const store = configureStore({ reducer: rootReducer, preloadedState });

  const applyTheme = () => {
    const { mode } = store.getState().theme;
    document.documentElement.classList.toggle("dark", mode === "dark");
    localStorage.setItem("theme", mode);
  };
  store.subscribe(() => {
    applyTheme();
    const { current, currentSavedId } = store.getState().recipes;
    try {
      localStorage.setItem(
        CURRENT_KEY,
        JSON.stringify({ current, currentSavedId })
      );
    } catch {}
  });

  return store;
};

export const store = setupStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
