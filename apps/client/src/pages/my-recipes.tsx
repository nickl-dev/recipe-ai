import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { deleteRecipe, fetchSaved } from "@/features/recipes.slice";
import { RecipeCard } from "@/components/recipe-card";
import { RecipeCardSkeleton } from "@/components/recipe-card-skeleton";
import { Button } from "@/components/ui/button";
import { DeleteRecipe } from "@/components/delete-recipe";

export default function MyRecipes() {
  const dispatch = useAppDispatch();
  const { saved, savedLoading, savedError } = useAppSelector((s) => s.recipes);

  useEffect(() => {
    dispatch(fetchSaved());
  }, [dispatch]);

  const onDelete = (id: string) => {
    if (window.confirm("Delete this recipe?")) dispatch(deleteRecipe(id));
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold">My recipes</h1>

      {savedError && <p className="text-sm text-destructive">{savedError}</p>}

      {savedLoading && saved.length === 0 ? (
        <>
          <RecipeCardSkeleton />
          <RecipeCardSkeleton />
        </>
      ) : saved.length === 0 && !savedError ? (
        <div className="space-y-3 rounded-xl border border-dashed p-8 text-center">
          <p className="text-muted-foreground">Nothing saved yet.</p>
          <Button asChild>
            <Link to="/dashboard">Generate a recipe</Link>
          </Button>
        </div>
      ) : (
        saved.map((r) => (
          <RecipeCard
            key={r.id}
            recipe={r.data}
            actions={
              <DeleteRecipe
                title={r.title}
                onConfirm={() => dispatch(deleteRecipe(r.id))}
              />
            }
          />
        ))
      )}
    </div>
  );
}
