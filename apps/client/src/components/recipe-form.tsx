import { useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { generateRecipe } from "@/features/recipes.slice";
import { Spinner } from "./ui/spinner";

export function RecipeForm() {
  const { generating, generateError } = useAppSelector(
    (state) => state.recipes
  );
  const dispatch = useAppDispatch();

  const [chips, setChips] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [diet, setDiet] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [maxTime, setMaxTime] = useState("");
  const [servings, setServings] = useState("2");

  const addDraft = () => {
    const v = draft.trim();
    if (v && !chips.includes(v)) setChips([...chips, v]);
    setDraft("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addDraft();
    }
  };

  const submit = (e: React.SubmitEvent) => {
    e.preventDefault();
    const v = draft.trim();
    const ingredients = v && !chips.includes(v) ? [...chips, v] : chips;
    if (!ingredients.length) return;
    setChips(ingredients);
    setDraft("");
    dispatch(
      generateRecipe({
        ingredients,
        diet: diet || undefined,
        cuisine: cuisine || undefined,
        maxTimeMinutes: maxTime ? Number(maxTime) : undefined,
        servings: Number(servings) || 2
      })
    );
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {chips.map((c) => (
          <Badge
            key={c}
            className="cursor-pointer"
            onClick={() => setChips(chips.filter((x) => x !== c))}
          >
            {c} ×
          </Badge>
        ))}
      </div>
      <Input
        placeholder="Add an ingredient, press Enter"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          placeholder="Diet (e.g. vegan)"
          value={diet}
          onChange={(e) => setDiet(e.target.value)}
        />
        <Input
          placeholder="Cuisine (e.g. Thai)"
          value={cuisine}
          onChange={(e) => setCuisine(e.target.value)}
        />
        <Input
          type="number"
          min={1}
          placeholder="Max minutes"
          value={maxTime}
          onChange={(e) => setMaxTime(e.target.value)}
        />
        <Input
          type="number"
          min={1}
          max={20}
          placeholder="Servings"
          value={servings}
          onChange={(e) => setServings(e.target.value)}
        />
      </div>

      {generateError && (
        <p className="text-sm text-destructive text-center">{generateError}</p>
      )}

      <Button
        type="submit"
        disabled={generating || (!chips.length && !draft.trim())}
      >
        {generating ? <Spinner /> : "Generate recipe"}
      </Button>
    </form>
  );
}
