import { recipeApi } from "@/lib/api-recipes";
import {
  type Recipe,
  type SavedRecipe,
  type GenerateRequest,
  recipeSchema
} from "@recipe/shared";
import {
  createAsyncThunk,
  createSlice,
  type PayloadAction
} from "@reduxjs/toolkit";

export const CURRENT_KEY = "recipe-ai:current";

function loadCurrent(): Pick<State, "current" | "currentSavedId"> {
  try {
    const raw = JSON.parse(localStorage.getItem(CURRENT_KEY) ?? "null");
    const parsed = recipeSchema.safeParse(raw?.current);
    if (parsed.success)
      return {
        current: parsed.data,
        currentSavedId:
          typeof raw.currentSavedId === "string" ? raw.currentSavedId : null
      };
  } catch {}
  return { current: null, currentSavedId: null };
}

type State = {
  current: Recipe | null;
  currentSavedId: string | null;
  generating: boolean;
  generateError: string | null;
  saved: SavedRecipe[];
  savedLoading: boolean;
  savedError: string | null;
  saving: boolean;
  deleting: boolean;
  deleteError: string | null;
};

const emptyState: State = {
  current: null,
  currentSavedId: null,
  generating: false,
  generateError: null,
  saved: [],
  savedLoading: false,
  savedError: null,
  saving: false,
  deleting: false,
  deleteError: null
};

const initialState: State = {
  ...loadCurrent(),
  generating: false,
  generateError: null,
  saved: [],
  savedLoading: false,
  savedError: null,
  saving: false,
  deleting: false,
  deleteError: null
};

export const generateRecipe = createAsyncThunk(
  "recipes/generate",
  (req: GenerateRequest) => recipeApi.generateRecipe(req)
);

export const fetchSaved = createAsyncThunk("recipes/fetchSaved", () =>
  recipeApi.fetchSaved()
);

export const saveRecipe = createAsyncThunk("recipes/save", (recipe: Recipe) =>
  recipeApi.saveRecipe(recipe)
);

export const deleteRecipe = createAsyncThunk(
  "recipes/delete",
  async (id: string) => {
    const response = await recipeApi.deleteRecipe(id);
    return response;
  }
);

const recipesSlice = createSlice({
  name: "recipes",
  initialState,
  reducers: {
    clearError: (state) => {
      state.generateError = "";
    },
    resetRecipes: () => emptyState
  },
  extraReducers: (builder) => {
    builder.addCase(generateRecipe.pending, (state) => {
      state.generating = true;
      state.generateError = null;
      state.currentSavedId = null;
    });
    builder.addCase(generateRecipe.fulfilled, (state, action) => {
      state.generating = false;
      state.current = action.payload;
    });
    builder.addCase(generateRecipe.rejected, (state, action) => {
      console.log({ reducer: "generateRecipe/rejected", action });
      state.generating = false;
      state.generateError = action.error.message ?? "Something went wrong";
    });
    builder.addCase(fetchSaved.pending, (state) => {
      state.savedLoading = true;
      state.savedError = null;
    });
    builder.addCase(fetchSaved.fulfilled, (state, action) => {
      state.savedLoading = false;
      state.saved = action.payload;
    });
    builder.addCase(fetchSaved.rejected, (state, action) => {
      state.savedLoading = false;
      state.savedError = action.error.message ?? "Something went wrong";
    });
    builder.addCase(saveRecipe.pending, (state) => {
      state.saving = true;
    });
    builder.addCase(saveRecipe.fulfilled, (state, action) => {
      console.log({ function: "saveRecipe.fulfilled", action });
      state.saving = false;
      state.currentSavedId = action.payload.id;
      state.saved = [
        action.payload,
        ...state.saved.filter(({ id }) => id !== action.payload.id)
      ];
    });
    builder.addCase(saveRecipe.rejected, (state, action) => {
      state.saving = false;
      state.generateError = action.error.message ?? "Could not save recipe";
    });
    builder.addCase(deleteRecipe.pending, (state) => {
      state.deleting = true;
      state.deleteError = null;
    });
    builder.addCase(
      deleteRecipe.fulfilled,
      (state, action: PayloadAction<string>) => {
        state.deleting = false;
        state.saved = state.saved.filter(({ id }) => id !== action.payload);
        if (state.currentSavedId === action.payload)
          state.currentSavedId = null;
      }
    );
    builder.addCase(deleteRecipe.rejected, (state, action) => {
      state.deleting = false;
      state.deleteError = action.error.message ?? "Could not save recipe";
    });
  }
});

export const { clearError, resetRecipes } = recipesSlice.actions;
export default recipesSlice.reducer;
