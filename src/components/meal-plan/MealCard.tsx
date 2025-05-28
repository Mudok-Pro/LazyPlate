
"use client";

import type { DailyMealPlan, MealContextForRecipe, MealEntry } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Utensils, CalendarDays, Dumbbell, Activity, Apple, UtensilsCrossed, Replace as ReplaceIcon, CookingPot } from "lucide-react";

interface MealCardProps {
  dailyPlan: DailyMealPlan;
  onViewRecipe: (mealContext: MealContextForRecipe) => void;
  onReplaceMealRequest: (day: string, mealIndex: number, mealName: string, mealType: string) => void; // New prop
  cuisinePreference: string; 
}

const extractIngredientsFromName = (mealName: string): string => {
  if (!mealName) return "";
  const commonWords = /with|and|in|on|for|to|a|an|the|of/gi;
  let ingredients = mealName.replace(commonWords, '').replace(/,/g, ' ').trim();
  ingredients = ingredients.replace(/\s+/g, ', ');
  return ingredients || mealName; 
};

const getMealIcon = (mealType: string) => {
  const lowerCaseMealType = mealType.toLowerCase();
  if (lowerCaseMealType.includes("pre-workout")) return <Dumbbell size={20} className="text-blue-500" />;
  if (lowerCaseMealType.includes("post-workout")) return <Activity size={20} className="text-green-500" />;
  if (lowerCaseMealType.includes("snack")) return <Apple size={20} className="text-red-500" />;
  if (lowerCaseMealType.startsWith("meal")) return <CookingPot size={20} className="text-yellow-600" />;
  
  if (lowerCaseMealType.includes("breakfast")) return <CookingPot size={20} className="text-orange-500" />;
  if (lowerCaseMealType.includes("lunch")) return <Utensils size={20} className="text-teal-500" />;
  if (lowerCaseMealType.includes("dinner")) return <UtensilsCrossed size={20} className="text-purple-500" />;
  
  return <CookingPot size={20} className="text-gray-500" />;
};

const getMainMealDisplayIcon = (mealType: string) => {
  const lowerCaseMealType = mealType.toLowerCase();
  if (lowerCaseMealType.includes("pre-workout")) return <Dumbbell size={48} className="text-muted-foreground/70" />;
  if (lowerCaseMealType.includes("post-workout")) return <Activity size={48} className="text-muted-foreground/70" />;
  if (lowerCaseMealType.includes("snack")) return <Apple size={48} className="text-muted-foreground/70" />;
  if (lowerCaseMealType.startsWith("meal")) return <CookingPot size={48} className="text-muted-foreground/70" />;
  
  if (lowerCaseMealType.includes("breakfast")) return <CookingPot size={48} className="text-muted-foreground/70" />;
  if (lowerCaseMealType.includes("lunch")) return <Utensils size={48} className="text-muted-foreground/70" />;
  if (lowerCaseMealType.includes("dinner")) return <UtensilsCrossed size={48} className="text-muted-foreground/70" />;

  return <CookingPot size={48} className="text-muted-foreground/70" />;
}


export function MealCard({ dailyPlan, onViewRecipe, onReplaceMealRequest, cuisinePreference }: MealCardProps) {
  return (
    <Card className="w-full shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col bg-card">
      <CardHeader className="pb-3 pt-4 px-4">
        <CardTitle className="text-xl font-semibold text-primary flex items-center gap-2">
          <CalendarDays className="w-5 h-5" /> {dailyPlan.day}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 px-4 pb-4 flex-grow">
        {dailyPlan.meals.map((meal: MealEntry, index: number) => (
          meal.name && (
            <div key={`${dailyPlan.day}-${meal.type}-${index}`} className="p-3 rounded-lg border bg-background flex flex-col space-y-2 shadow-sm">
              <div className="flex justify-between items-start">
                <h4 className="text-md font-medium text-accent flex items-center gap-2">
                  {getMealIcon(meal.type)} {meal.type}
                </h4>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onReplaceMealRequest(dailyPlan.day, index, meal.name, meal.type)}
                    className="text-muted-foreground hover:text-accent h-7 w-7"
                    title="Replace this meal"
                  >
                    <ReplaceIcon className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onViewRecipe({ 
                      mealName: meal.name,
                      mealType: meal.type, 
                      potentialIngredients: extractIngredientsFromName(meal.name),
                      cuisine: cuisinePreference 
                    })}
                     className="text-muted-foreground hover:text-accent h-7 w-7"
                     title="View recipe"
                  >
                    <Utensils className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <div className="relative w-full aspect-[16/7] rounded-md my-1 bg-muted/30 flex items-center justify-center overflow-hidden">
                {getMainMealDisplayIcon(meal.type)}
              </div>
              
              <p className="text-foreground/90 text-sm leading-snug">{meal.name}</p>
            </div>
          )
        ))}
      </CardContent>
    </Card>
  );
}
