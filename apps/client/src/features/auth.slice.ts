import {
  createAsyncThunk,
  createSlice,
  type PayloadAction
} from "@reduxjs/toolkit";
import { authApi, type User } from "../lib/api-auth";
import { CURRENT_KEY } from "./recipes.slice";

interface Credentials {
  email: string;
  password: string;
}

interface AuthState {
  user: User | null;
  ready: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  ready: false,
  loading: false,
  error: ""
};

export const fetchMe = createAsyncThunk("auth/me", () => authApi.me());
export const login = createAsyncThunk("auth/login", (c: Credentials) =>
  authApi.login(c.email, c.password)
);
export const register = createAsyncThunk("auth/register", (c: Credentials) =>
  authApi.register(c.email, c.password)
);
export const logout = createAsyncThunk("auth/logout", () => authApi.logout());

const slice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = "";
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) Object.assign(state.user, action.payload);
    }
  },
  extraReducers: (builders) => {
    builders.addCase(fetchMe.fulfilled, (state, action) => {
      state.user = action.payload;
      state.ready = true;
    });
    builders.addCase(fetchMe.rejected, (state) => {
      state.user = null;
      state.ready = true;
    });
    for (const thunk of [login, register]) {
      builders.addCase(thunk.pending, (state) => {
        state.loading = true;
        state.error = "";
      });
      builders.addCase(thunk.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      });
      builders.addCase(thunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Something went wrong";
      });
    }
    builders.addCase(logout.pending, (state) => {
      state.ready = false;
      state.user = null;
      // Clear most recently generated recipe
      localStorage.removeItem(CURRENT_KEY);
    });
    builders.addCase(logout.fulfilled, (state) => {
      state.ready = true;
      state.user = null;
    });
    builders.addCase(logout.rejected, (state) => {
      state.ready = true;
      state.user = null;
    });
  }
});

export const { clearError, updateUser } = slice.actions;
export default slice.reducer;
