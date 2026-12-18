import { RecipeFormSkeleton } from "./recipe-form-skeleton";
import { RecipeCardSkeleton } from "./recipe-card-skeleton";

export default function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-xl space-y-6 p-6">
      <RecipeFormSkeleton />
      <RecipeCardSkeleton />
    </div>
  );
}
