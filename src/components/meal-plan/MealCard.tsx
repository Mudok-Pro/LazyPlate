"use client";

import type { Meal, MealContextForRecipe } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Utensils, CalendarDays, Sun, CloudSun, Moon, AppleIcon } from "lucide-react";

interface MealCardProps {
  dayMeal: Meal;
  onViewRecipe: (mealContext: MealContextForRecipe) => void;
  cuisinePreference: string; 
}

// Helper to extract potential ingredients from meal name
const extractIngredientsFromName = (mealName: string): string => {
  // Simple extraction: remove common words and use the rest.
  // This can be improved with more sophisticated NLP if needed.
  const commonWords = /with|and|in|on|for|to|a|an|the|of/gi;
  let ingredients = mealName.replace(commonWords, '').replace(/,/g, ' ').trim();
  // Replace multiple spaces with a single comma and space
  ingredients = ingredients.replace(/\s+/g, ', ');
  return ingredients || mealName; // Fallback to mealName if extraction yields empty
};


export function MealCard({ dayMeal, onViewRecipe, cuisinePreference }: MealCardProps) {
  const mealItems = [
    { name: "Breakfast", value: dayMeal.breakfast, icon: <Sun className="w-5 h-5 text-yellow-500" /> },
    { name: "Lunch", value: dayMeal.lunch, icon: <CloudSun className="w-5 h-5 text-orange-400" /> },
    { name: "Dinner", value: dayMeal.dinner, icon: <Moon className="w-5 h-5 text-indigo-400" /> },
    { name: "Snacks", value: dayMeal.snacks, icon: <AppleIcon className="w-5 h-5 text-green-500" /> },
  ];

  return (
    <Card className="w-full shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary flex items-center gap-2">
          <CalendarDays className="w-6 h-6" /> {dayMeal.day}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {mealItems.map((item) => (
          item.value && (
            <div key={item.name} className="p-3 rounded-md border bg-card/50">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-lg font-medium text-accent flex items-center gap-2">
                    {item.icon} {item.name}
                  </h4>
                  <p className="text-foreground/80">{item.value}</p>
                </div>
                {item.name !== "Snacks" && ( // Don't show recipe button for snacks, or adjust as needed
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewRecipe({ 
                      mealName: item.value, 
                      potentialIngredients: extractIngredientsFromName(item.value),
                      cuisine: cuisinePreference 
                    })}
                    className="text-accent border-accent hover:bg-accent hover:text-accent-foreground"
                  >
                    <Utensils className="w-4 h-4 mr-2" /> View Recipe
                  </Button>
                )}
              </div>
            </div>
          )
        ))}
      </CardContent>
    </Card>
  );
}
