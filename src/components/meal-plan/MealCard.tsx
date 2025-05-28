
"use client";

import type { Meal, MealContextForRecipe } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Utensils, CalendarDays, Sun, CloudSun, Moon, AppleIcon as TitleAppleIcon, Coffee, Sandwich, ChefHat, Apple as MainAppleIcon } from "lucide-react";

interface MealCardProps {
  dayMeal: Meal;
  onViewRecipe: (mealContext: MealContextForRecipe) => void;
  cuisinePreference: string; 
}

// Helper to extract potential ingredients from meal name for recipe context
const extractIngredientsFromName = (mealName: string): string => {
  if (!mealName) return "";
  const commonWords = /with|and|in|on|for|to|a|an|the|of/gi;
  let ingredients = mealName.replace(commonWords, '').replace(/,/g, ' ').trim();
  ingredients = ingredients.replace(/\s+/g, ', ');
  return ingredients || mealName; 
};

export function MealCard({ dayMeal, onViewRecipe, cuisinePreference }: MealCardProps) {
  const mealItems = [
    { name: "Breakfast", value: dayMeal.breakfast, titleIcon: <Sun className="w-5 h-5 text-yellow-500" />, mainIcon: <Coffee size={56} className="text-muted-foreground" /> },
    { name: "Lunch", value: dayMeal.lunch, titleIcon: <CloudSun className="w-5 h-5 text-orange-400" />, mainIcon: <Sandwich size={56} className="text-muted-foreground" /> },
    { name: "Dinner", value: dayMeal.dinner, titleIcon: <Moon className="w-5 h-5 text-indigo-400" />, mainIcon: <ChefHat size={56} className="text-muted-foreground" /> },
    { name: "Snacks", value: dayMeal.snacks, titleIcon: <TitleAppleIcon className="w-5 h-5 text-green-500" />, mainIcon: <MainAppleIcon size={56} className="text-muted-foreground" /> },
  ];

  return (
    <Card className="w-full shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary flex items-center gap-2">
          <CalendarDays className="w-6 h-6" /> {dayMeal.day}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 flex-grow">
        {mealItems.map((item) => (
          item.value && (
            <div key={item.name} className="p-3 rounded-md border bg-card/50 flex flex-col space-y-2">
              <div className="flex justify-between items-start">
                <h4 className="text-lg font-medium text-accent flex items-center gap-2">
                  {item.titleIcon} {item.name}
                </h4>
                {item.name !== "Snacks" && ( 
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewRecipe({ 
                      mealName: item.value, 
                      potentialIngredients: extractIngredientsFromName(item.value),
                      cuisine: cuisinePreference 
                    })}
                    className="text-accent border-accent hover:bg-accent hover:text-accent-foreground whitespace-nowrap ml-2"
                  >
                    <Utensils className="w-4 h-4 mr-2" /> Recipe
                  </Button>
                )}
              </div>
              
              <div className="relative w-full aspect-video rounded-md my-2 bg-muted/60 flex items-center justify-center overflow-hidden">
                {item.mainIcon}
              </div>
              
              <p className="text-foreground/80 text-sm">{item.value}</p>
            </div>
          )
        ))}
      </CardContent>
    </Card>
  );
}
