export interface UserPreferences {
  dietaryRestrictions: string;
  cuisinePreferences: string;
  budget: "low" | "medium" | "high" | string; // Allow string for custom input, but suggest fixed values
  householdSize: number;
  mealsPerWeek: number;
}

export interface Meal {
  day: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks: string;
}

export interface MealPlanData {
  mealPlan: Meal[];
  groceryList: string;
}

export interface Recipe {
  recipeName: string;
  prepTime: string;
  cookTime: string;
  instructions: string;
}

// For storing meal name and its potential ingredients for recipe lookup
export interface MealContextForRecipe {
  mealName: string;
  // Attempt to extract key ingredients from meal name for better recipe generation
  potentialIngredients: string; 
  cuisine: string;
}
