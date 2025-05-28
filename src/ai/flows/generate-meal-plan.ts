
'use server';
/**
 * @fileOverview Generates a personalized weekly meal plan based on user preferences.
 *
 * - generateMealPlan - A function that generates the meal plan.
 * - MealPlanInput - The input type for the generateMealPlan function.
 * - MealPlanOutput - The return type for the generateMealPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MealPlanInputSchema = z.object({
  dietaryRestrictions: z
    .string()
    .describe(
      'Dietary restrictions of the user, such as vegan, vegetarian, gluten-free, keto, etc.'
    ),
  allergies: z.string().optional().describe('A comma-separated list of food allergies the user has (e.g., peanuts, shellfish). Meals must strictly avoid these ingredients.'),
  cuisinePreferences: z
    .string()
    .describe('Cuisine preferences of the user, such as Italian, Mexican, Indian, etc.'),
  budget: z.string().describe('The budget of the user for the weekly meal plan.'),
  householdSize: z.number().describe('The number of people in the household.'),
  numberOfDays: z.number().min(1).max(7).describe('The number of days the meal plan should cover (e.g., 7 for a week).'),
  mealsPerDay: z.number().min(1).max(6).describe('The number of main meals to plan for each day (e.g., 3).'),
  includeWorkoutMeals: z.boolean().optional().describe('Whether to include dedicated pre-workout and post-workout meals.'),
  targetDailyCalories: z.number().optional().describe('Optional target daily caloric intake for the user.'),
  macronutrientTargets: z.string().optional().describe('Optional macronutrient targets for the user (e.g., high protein, low carb, or 40% Protein / 30% Carbs / 30% Fat).'),
  micronutrientPreferences: z.string().optional().describe('Optional micronutrient preferences for the user (e.g., high in Iron, Vitamin D).'),
});

export type MealPlanInput = z.infer<typeof MealPlanInputSchema>;

const MealPlanOutputSchema = z.object({
  mealPlan: z.array(
    z.object({
      day: z.string().describe('The day of the week or day number (e.g., "Monday", "Day 1").'),
      meals: z.array(
        z.object({
          type: z.string().describe('Type of the meal (e.g., "Meal 1", "Pre-workout Meal", "Snack").'),
          name: z.string().describe('Name/description of the meal (e.g., "Oatmeal with berries and nuts").'),
        })
      ).describe('A list of meals for the day, including their type and name.'),
    })
  ).describe('A list of daily meal plans for the specified number of days.'),
  groceryList: z
    .string()
    .describe('A categorized shopping list for all the ingredients in the meal plan, including estimated quantities.'),
});

export type MealPlanOutput = z.infer<typeof MealPlanOutputSchema>;

export async function generateMealPlan(input: MealPlanInput): Promise<MealPlanOutput> {
  return generateMealPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMealPlanPrompt',
  input: {schema: MealPlanInputSchema},
  output: {schema: MealPlanOutputSchema},
  prompt: `You are a meal planning expert. Generate a meal plan for {{{numberOfDays}}} days based on the user's preferences.

Preferences:
Dietary Restrictions: {{{dietaryRestrictions}}}
{{#if allergies}}Allergies (Strictly Avoid): {{{allergies}}}{{/if}}
Cuisine Preferences: {{{cuisinePreferences}}}
Budget: {{{budget}}}
Household Size: {{{householdSize}}}
Meals per Day (Main): {{{mealsPerDay}}}
{{#if includeWorkoutMeals}}Include Pre & Post-workout Meals: Yes{{else}}Include Pre & Post-workout Meals: No{{/if}}
{{#if targetDailyCalories}}Target Daily Calories: {{{targetDailyCalories}}}{{/if}}
{{#if macronutrientTargets}}Macronutrient Targets: {{{macronutrientTargets}}}{{/if}}
{{#if micronutrientPreferences}}Micronutrient Preferences: {{{micronutrientPreferences}}}{{/if}}

Instructions:
1.  The meal plan should cover {{{numberOfDays}}} days. For each day, list the meals.
2.  Each day should include {{{mealsPerDay}}} main meals. Label them sequentially (e.g., "Meal 1", "Meal 2", ... "Meal {{{mealsPerDay}}}").
3.  {{#if includeWorkoutMeals}}
    For each day, also include one "Pre-workout Meal" and one "Post-workout Meal".
    - Pre-workout meals should be relatively light, providing carbohydrates for energy and some protein (e.g., fruit with yogurt, a small smoothie, rice cakes with almond butter).
    - Post-workout meals should focus on protein for muscle repair and carbohydrates to replenish glycogen (e.g., chicken breast with sweet potato, protein shake with a banana, Greek yogurt with berries and granola).
    Integrate these workout meals logically within the sequence of main meals, or list them separately if that's clearer. Typically, a pre-workout meal is 1-2 hours before exercise, and a post-workout meal is within 1-2 hours after.
    {{/if}}
4.  You can also include "Snack" meals if appropriate to meet calorie targets or fill gaps, especially if the user has high calorie needs or many meals per day.
5.  Ensure that the meal plan is balanced and healthy.
6.  {{#if allergies}}It is CRITICAL that all meals strictly AVOID any ingredients listed in the allergies: {{{allergies}}}. Double-check this.{{/if}}
7.  {{#if targetDailyCalories}}Attempt to align the total daily calories for each day reasonably close to the user's target of {{{targetDailyCalories}}} calories.{{/if}}
8.  {{#if macronutrientTargets}}Attempt to meet the specified macronutrient targets: {{{macronutrientTargets}}}.{{/if}}
9.  {{#if micronutrientPreferences}}Try to include foods rich in the specified micronutrients: {{{micronutrientPreferences}}}.{{/if}}
10. Provide a categorized shopping list for all the ingredients in the meal plan, including estimated quantities (e.g., "Chicken breast: 1kg", "Sweet potatoes: 2kg", "Olive oil: 250ml"). Consider the household size and number of days when estimating quantities.

Output Format:
The output MUST be a JSON object matching the defined schema.
Each day's plan within 'mealPlan' should have a 'day' (e.g., "Day 1", "Day 2") and a 'meals' array.
Each item in the 'meals' array must be an object with 'type' (string, e.g., "Meal 1", "Pre-workout Meal", "Snack") and 'name' (string, e.g., "Oatmeal with berries").

Example for one day in the 'mealPlan' array (if includeWorkoutMeals is true and mealsPerDay is 3):
{
  "day": "Day 1",
  "meals": [
    { "type": "Meal 1", "name": "Scrambled eggs with spinach and whole-wheat toast" },
    { "type": "Pre-workout Meal", "name": "Banana with a tablespoon of peanut butter" },
    { "type": "Meal 2", "name": "Grilled chicken salad with mixed greens and quinoa" },
    { "type": "Post-workout Meal", "name": "Protein shake (whey) with oats and berries" },
    { "type": "Meal 3", "name": "Baked salmon with roasted asparagus and brown rice" },
    { "type": "Snack", "name": "Apple slices with almond butter" }
  ]
}

Ensure the grocery list is comprehensive and well-categorized.
`,
});

const generateMealPlanFlow = ai.defineFlow(
  {
    name: 'generateMealPlanFlow',
    inputSchema: MealPlanInputSchema,
    outputSchema: MealPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output || !output.mealPlan || !output.groceryList) {
      throw new Error("AI did not return a valid meal plan or grocery list. Output: " + JSON.stringify(output));
    }
    // Ensure each day in mealPlan has a meals array.
    if (output.mealPlan.some(day => !Array.isArray(day.meals))) {
        throw new Error("AI returned a meal plan with missing or invalid 'meals' array for one or more days. Output: " + JSON.stringify(output.mealPlan));
    }
    return output;
  }
);
