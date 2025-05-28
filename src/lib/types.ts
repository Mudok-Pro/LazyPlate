
export interface UserPreferences {
  dietaryRestrictions: string;
  cuisinePreferences: string;
  budget: "low" | "medium" | "high" | string; // Allow string for custom input, but suggest fixed values
  householdSize: number;
  mealsPerWeek: number;

  // Optional fields for user to fill directly or via calculator
  targetDailyCalories?: number; 
  micronutrientPreferences?: string; 
  macronutrientTargets?: string; // New: e.g., "High Protein, Low Carb" or "40P/30C/30F"
  allergies?: string; // New: e.g., "Peanuts, Shellfish, Gluten"

  // Fields for calorie calculator - these are part of UserPreferences
  // as they might be useful to pre-fill or remember, but are optional.
  age?: number;
  height?: number; // e.g., in cm
  weight?: number; // e.g., in kg
  gender?: "male" | "female" | "other";
  activityLevel?: "sedentary" | "light" | "moderate" | "active" | "veryActive" | "extraActive";
  goal?: "lose" | "maintain" | "gain";
  bodyFatPercentage?: number; // Optional, as a percentage e.g., 15 for 15%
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
  estimatedCalories?: number;
  estimatedMacronutrients?: string;
}

// For storing meal name and its potential ingredients for recipe lookup
export interface MealContextForRecipe {
  mealName: string;
  // Attempt to extract key ingredients from meal name for better recipe generation
  potentialIngredients: string; 
  cuisine: string;
}

// Types for the new Calorie Calculator AI Flow
export interface CalorieCalculatorInputs {
  age: number;
  height: number; // in cm
  weight: number; // in kg
  gender: "male" | "female" | "other";
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "veryActive" | "extraActive";
  goal: "lose" | "maintain" | "gain";
  bodyFatPercentage?: number; // Optional
}

export interface CalorieCalculatorOutput {
  estimatedDailyCalories: number;
}
