import { RecipeFormSkeleton } from "./recipe-form-skeleton";
import { RecipeCardSkeleton } from "./recipe-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-xl space-y-6 p-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-70" />
      </div>
      <RecipeFormSkeleton />
      <RecipeCardSkeleton />
    </div>
  );
}
