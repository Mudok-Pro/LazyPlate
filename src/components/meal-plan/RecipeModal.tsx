
"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import type { MealContextForRecipe, Recipe } from "@/lib/types";
import { provideRecipeInstructions } from "@/ai/flows/provide-recipe-instructions";
import { CookingPot, TimerIcon, Utensils, Flame, PieChart } from "lucide-react";

interface RecipeModalProps {
  mealContext: MealContextForRecipe | null;
  isOpen: boolean;
  onClose: () => void;
}

export function RecipeModal({ mealContext, isOpen, onClose }: RecipeModalProps) {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && mealContext) {
      const fetchRecipe = async () => {
        setIsLoading(true);
        setError(null);
        setRecipe(null);
        try {
          const recipeData = await provideRecipeInstructions({
            mealName: mealContext.mealName,
            mealType: mealContext.mealType, // Pass mealType
            ingredients: mealContext.potentialIngredients,
            cuisine: mealContext.cuisine,
          });
          setRecipe(recipeData);
        } catch (err) {
          console.error("Failed to fetch recipe:", err);
          const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
          setError(`Sorry, we couldn't fetch the recipe right now. ${errorMessage}. Please try again later.`);
        } finally {
          setIsLoading(false);
        }
      };
      fetchRecipe();
    }
  }, [isOpen, mealContext]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg md:max-w-xl lg:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader className="pr-6"> {/* Added pr-6 to prevent overlap with close button */}
          <DialogTitle className="text-2xl text-primary flex items-center gap-2">
             <CookingPot size={28} /> {mealContext?.mealName || "Recipe"}
          </DialogTitle>
          {mealContext?.mealType && <DialogDescription className="text-sm text-muted-foreground">Type: {mealContext.mealType}</DialogDescription>}
          {isLoading && (
            <DialogDescription>Fetching your delicious recipe...</DialogDescription>
          )}
          {error && (
            <DialogDescription className="text-destructive">{error}</DialogDescription>
          )}
        </DialogHeader>
        
        <ScrollArea className="flex-grow min-h-0"> {/* Ensure ScrollArea can shrink and grow */}
          <div className="p-4 pb-8"> {/* Added more bottom padding (pb-8) to this inner div */}
            {isLoading && (
              <div className="space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-20 w-full mt-2" />
                <Skeleton className="h-20 w-full" />
              </div>
            )}
            {recipe && !isLoading && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-accent">{recipe.recipeName}</h3>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Utensils size={16} /> Prep: {recipe.prepTime}</span>
                  <span className="flex items-center gap-1"><TimerIcon size={16} /> Cook: {recipe.cookTime}</span>
                  {recipe.estimatedCalories != null && (
                    <span className="flex items-center gap-1"><Flame size={16} /> Calories: ~{recipe.estimatedCalories} kcal</span>
                  )}
                  {recipe.estimatedMacronutrients && (
                    <span className="flex items-center gap-1"><PieChart size={16} /> Macros: {recipe.estimatedMacronutrients}</span>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-foreground mt-3">Instructions:</h4>
                  <p className="whitespace-pre-line text-foreground/90 leading-relaxed">
                    {recipe.instructions}
                  </p>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        
        <DialogFooter className="mt-auto pt-4">
          <Button onClick={onClose} variant="outline">Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

