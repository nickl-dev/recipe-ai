import type { Recipe } from "@recipe/shared";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Spinner } from "./ui/spinner";
import { Button } from "./ui/button";
import { saveRecipe } from "@/features/recipes.slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

type Props = { recipe: Recipe };

export function RecipeCard({ recipe }: Props) {
  const dispatch = useAppDispatch();
  const { saving, current, currentSaved } = useAppSelector(
    (state) => state.recipe
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{recipe.title}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {recipe.cookTimeMinutes} min · serves {recipe.servings}
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <section>
          <h3 className="mb-2 font-medium">Ingredients</h3>
          <ul className="space-y-1 text-sm">
            {recipe.ingredients.map((i, idx) => (
              <li key={idx}>
                <span className="font-medium">{i.amount}</span> {i.name}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="mb-2 font-medium">Steps</h3>
          <ol className="list-decimal space-y-2 pl-5 text-sm">
            {recipe.steps.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ol>
        </section>
      </CardContent>
      <CardFooter className="gap-2">
        <Button
          onClick={() => dispatch(saveRecipe(current))}
          disabled={saving || currentSaved}
        >
          {currentSaved ? "Saved ✓" : saving ? <Spinner /> : "Save recipe"}
        </Button>
      </CardFooter>
    </Card>
  );
}
