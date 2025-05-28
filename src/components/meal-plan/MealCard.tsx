
"use client";

import type { DailyMealPlan, MealContextForRecipe, MealEntry } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Utensils, CalendarDays, Dumbbell, Activity, Apple, UtensilsCrossed } from "lucide-react"; // Added Dumbbell, Activity, UtensilsCrossed

interface MealCardProps {
  dailyPlan: DailyMealPlan;
  onViewRecipe: (mealContext: MealContextForRecipe) => void;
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
  if (lowerCaseMealType.includes("pre-workout")) return <Dumbbell size={24} className="text-blue-500" />;
  if (lowerCaseMealType.includes("post-workout")) return <Activity size={24} className="text-green-500" />;
  if (lowerCaseMealType.includes("snack")) return <Apple size={24} className="text-red-500" />;
  if (lowerCaseMealType.startsWith("meal")) return <Utensils size={24} className="text-yellow-500" />; // For "Meal 1", "Meal 2"
  
  // Fallback icons for traditional meal types if AI uses them
  if (lowerCaseMealType.includes("breakfast")) return <Utensils size={24} className="text-orange-500" />;
  if (lowerCaseMealType.includes("lunch")) return <Utensils size={24} className="text-teal-500" />;
  if (lowerCaseMealType.includes("dinner")) return <UtensilsCrossed size={24} className="text-purple-500" />;
  
  return <Utensils size={24} className="text-gray-500" />; // Default icon
};

const getMainMealDisplayIcon = (mealType: string) => {
  const lowerCaseMealType = mealType.toLowerCase();
  if (lowerCaseMealType.includes("pre-workout")) return <Dumbbell size={56} className="text-muted-foreground" />;
  if (lowerCaseMealType.includes("post-workout")) return <Activity size={56} className="text-muted-foreground" />;
  if (lowerCaseMealType.includes("snack")) return <Apple size={56} className="text-muted-foreground" />;
  if (lowerCaseMealType.startsWith("meal")) return <Utensils size={56} className="text-muted-foreground" />;
  
  // Fallback icons
  if (lowerCaseMealType.includes("breakfast")) return <Utensils size={56} className="text-muted-foreground" />;
  if (lowerCaseMealType.includes("lunch")) return <Utensils size={56} className="text-muted-foreground" />;
  if (lowerCaseMealType.includes("dinner")) return <UtensilsCrossed size={56} className="text-muted-foreground" />;

  return <Utensils size={56} className="text-muted-foreground" />; // Default icon
}


export function MealCard({ dailyPlan, onViewRecipe, cuisinePreference }: MealCardProps) {
  return (
    <Card className="w-full shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary flex items-center gap-2">
          <CalendarDays className="w-6 h-6" /> {dailyPlan.day}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 flex-grow">
        {dailyPlan.meals.map((meal: MealEntry, index: number) => (
          meal.name && ( // Ensure meal name exists
            <div key={`${dailyPlan.day}-${meal.type}-${index}`} className="p-3 rounded-md border bg-card/50 flex flex-col space-y-2">
              <div className="flex justify-between items-start">
                <h4 className="text-lg font-medium text-accent flex items-center gap-2">
                  {getMealIcon(meal.type)} {meal.type}
                </h4>
                {/* Allow recipe view for all meal types now */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewRecipe({ 
                    mealName: meal.name,
                    mealType: meal.type, 
                    potentialIngredients: extractIngredientsFromName(meal.name),
                    cuisine: cuisinePreference 
                  })}
                  className="text-accent border-accent hover:bg-accent hover:text-accent-foreground whitespace-nowrap ml-2"
                >
                  <Utensils className="w-4 h-4 mr-2" /> Recipe
                </Button>
              </div>
              
              <div className="relative w-full aspect-video rounded-md my-2 bg-muted/60 flex items-center justify-center overflow-hidden">
                {getMainMealDisplayIcon(meal.type)}
              </div>
              
              <p className="text-foreground/80 text-sm">{meal.name}</p>
            </div>
          )
        ))}
      </CardContent>
    </Card>
  );
}
