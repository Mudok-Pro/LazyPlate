
"use client";

import type { Meal, MealContextForRecipe } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Utensils, CalendarDays, Sun, CloudSun, Moon, AppleIcon } from "lucide-react";
import Image from 'next/image'; // Corrected import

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

// Helper to extract 1-2 keywords for data-ai-hint
const extractKeywordsForHint = (mealName: string): string => {
  if (!mealName) return "food meal";
  const commonWords = new Set(['with', 'and', 'in', 'on', 'for', 'to', 'a', 'an', 'the', 'of', 'some', 'my', 'is', 'are', 's', 'or', 'with', 'for']);
  const words = mealName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Allow alphanumeric, spaces, hyphens
    .split(/\s+/)
    .filter(word => word.length > 2 && !commonWords.has(word));
  
  if (words.length === 0) {
    const firstWords = mealName.toLowerCase().replace(/[^a-z0-9\s-]/g, '').split(/\s+/);
    if (firstWords.length > 0 && firstWords[0]) return firstWords[0];
    return "food"; // Absolute fallback
  }
  if (words.length === 1) return words[0];
  return words.slice(0, 2).join(' ');
};


export function MealCard({ dayMeal, onViewRecipe, cuisinePreference }: MealCardProps) {
  const mealItems = [
    { name: "Breakfast", value: dayMeal.breakfast, icon: <Sun className="w-5 h-5 text-yellow-500" /> },
    { name: "Lunch", value: dayMeal.lunch, icon: <CloudSun className="w-5 h-5 text-orange-400" /> },
    { name: "Dinner", value: dayMeal.dinner, icon: <Moon className="w-5 h-5 text-indigo-400" /> },
    { name: "Snacks", value: dayMeal.snacks, icon: <AppleIcon className="w-5 h-5 text-green-500" /> },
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
                  {item.icon} {item.name}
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
              
              <div className="relative w-full aspect-[16/9] rounded-md overflow-hidden my-2 bg-muted">
                <Image
                    src={`https://placehold.co/320x180.png`} 
                    alt={`Placeholder image for ${item.value}`}
                    fill
                    sizes="(max-width: 640px) 90vw, (max-width: 768px) 45vw, (max-width: 1024px) 30vw, 20vw"
                    className="object-cover rounded-md"
                    data-ai-hint={extractKeywordsForHint(item.value)}
                    priority={item.name === "Dinner"} // Prioritize loading dinner images slightly
                />
              </div>
              
              <p className="text-foreground/80 text-sm">{item.value}</p>
            </div>
          )
        ))}
      </CardContent>
    </Card>
  );
}
