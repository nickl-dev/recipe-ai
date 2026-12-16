import { configureStore, combineReducers } from "@reduxjs/toolkit";
import auth from "@/features/auth.slice";
import theme from "@/features/theme.slice";

const rootReducer = combineReducers({ auth, theme });

export const setupStore = (
  preloadedState?: Partial<ReturnType<typeof rootReducer>>
) => {
  const store = configureStore({ reducer: rootReducer, preloadedState });

  const applyTheme = () => {
    const { mode } = store.getState().theme;
    document.documentElement.classList.toggle("dark", mode === "dark");
    localStorage.setItem("theme", mode);
  };
  applyTheme();
  store.subscribe(applyTheme);

  return store;
};

export const store = setupStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
