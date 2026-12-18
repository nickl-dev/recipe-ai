import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { RecipeForm } from "@/components/recipe-form";
import { RecipeCard } from "@/components/recipe-card";
import { saveRecipe } from "@/features/recipes.slice";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export default function Dashboard() {
  const { current, saving, currentSaved } = useAppSelector((s) => s.recipes);
  const dispatch = useAppDispatch();

  return (
    <div className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold">What's in your kitchen?</h1>
      <RecipeForm />
      {current && (
        <RecipeCard
          recipe={current}
          actions={
            <Button
              onClick={() => dispatch(saveRecipe(current))}
              disabled={saving || currentSaved}
            >
              {currentSaved ? "Saved ✓" : saving ? <Spinner /> : "Save recipe"}
            </Button>
          }
        />
      )}
    </div>
  );
}
