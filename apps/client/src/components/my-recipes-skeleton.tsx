import {
  Card,
  CardContent,
  CardFooter,
  CardHeader
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function MyRecipesSkeleton() {
  return (
    <div
      className="mx-auto max-w-xl space-y-6 p-6"
      aria-busy="true"
      aria-label="Loading recipes"
    >
      <div className="space-y-2">
        <Skeleton className="h-7 w-40" />
      </div>
      {[...Array(3)].map((_, i) => (
        <Card key={i}>
          <CardHeader className="space-y-2">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-5 w-24" />
              {[...Array(4)].map((_, j) => (
                <Skeleton key={j} className="h-4 w-2/3" />
              ))}
            </div>
            <div className="space-y-2">
              <Skeleton className="h-5 w-16" />
              {[...Array(3)].map((_, j) => (
                <Skeleton key={j} className="h-4 w-full" />
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Skeleton className="h-9 w-20" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
