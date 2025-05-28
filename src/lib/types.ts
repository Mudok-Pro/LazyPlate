
export interface UserPreferences {
  dietaryRestrictions: string;
  cuisinePreferences: string;
  budget: "low" | "medium" | "high" | string;
  householdSize: number;
  numberOfDays: number; // New: Replaces mealsPerWeek
  mealsPerDay: number; // New: Number of main meals per day
  includeWorkoutMeals: boolean; // New: To add pre/post workout meals

  targetDailyCalories?: number;
  micronutrientPreferences?: string;
  macronutrientTargets?: string;
  allergies?: string;

  age?: number;
  height?: number;
  weight?: number;
  gender?: "male" | "female" | "other";
  activityLevel?: "sedentary" | "light" | "moderate" | "active" | "veryActive" | "extraActive";
  goal?: "lose" | "maintain" | "gain";
  bodyFatPercentage?: number;
}

export interface MealEntry {
  type: string; // e.g., "Meal 1", "Pre-workout Meal", "Snack"
  name: string; // e.g., "Oatmeal with berries"
}

export interface DailyMealPlan {
  day: string;
  meals: MealEntry[];
}

export interface MealPlanData {
  mealPlan: DailyMealPlan[];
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

export interface MealContextForRecipe {
  mealName: string;
  potentialIngredients: string;
  cuisine: string;
  mealType: string; // Added for more context
}

export interface CalorieCalculatorInputs {
  age: number;
  height: number;
  weight: number;
  gender: "male" | "female" | "other";
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "veryActive" | "extraActive";
  goal: "lose" | "maintain" | "gain";
  bodyFatPercentage?: number;
}

export interface CalorieCalculatorOutput {
  estimatedDailyCalories: number;
}

// For meal replacement feature
export interface MealIdentifier {
  day: string; // Day of the meal, e.g., "Day 1"
  mealIndex: number; // Index of the meal within that day's 'meals' array
  originalMealName: string;
  originalMealType: string;
}

export interface AlternativeMeal {
  name: string;
  estimatedCookTime?: string;
  tags?: string[]; // e.g., ["Quick", "Easy"]
}
