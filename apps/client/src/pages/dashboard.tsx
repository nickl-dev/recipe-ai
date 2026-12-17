import { useAppSelector } from "@/store/hooks";
import { RecipeForm } from "@/components/recipe-form";
import { RecipeCard } from "@/components/recipe-card";

export default function Dashboard() {
  const { current } = useAppSelector((s) => s.recipe);

  return (
    <div className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold">What's in your kitchen?</h1>
      <RecipeForm />
      {current && <RecipeCard recipe={current} />}
    </div>
  );
}
