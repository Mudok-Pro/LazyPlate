
// use server'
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
  mealsPerWeek: z.number().describe('The number of meals the user wants per week.'),
  targetDailyCalories: z.number().optional().describe('Optional target daily caloric intake for the user.'),
  macronutrientTargets: z.string().optional().describe('Optional macronutrient targets for the user (e.g., high protein, low carb, or 40% Protein / 30% Carbs / 30% Fat).'),
  micronutrientPreferences: z.string().optional().describe('Optional micronutrient preferences for the user (e.g., high in Iron, Vitamin D).'),
});

export type MealPlanInput = z.infer<typeof MealPlanInputSchema>;

const MealPlanOutputSchema = z.object({
  mealPlan: z.array(
    z.object({
      day: z.string().describe('The day of the week.'),
      breakfast: z.string().describe('The breakfast for the day.'),
      lunch: z.string().describe('The lunch for the day.'),
      dinner: z.string().describe('The dinner for the day.'),
      snacks: z.string().describe('The snacks for the day.'),
    })
  ).describe('A list of meals for the week, including breakfast, lunch, dinner, and snacks.'),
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
  prompt: `You are a meal planning expert. Generate a 7-day meal plan based on the user's dietary restrictions, allergies, cuisine preferences, budget, household size, and the number of meals they want per week.

Dietary Restrictions: {{{dietaryRestrictions}}}
{{#if allergies}}Allergies (Strictly Avoid): {{{allergies}}}{{/if}}
Cuisine Preferences: {{{cuisinePreferences}}}
Budget: {{{budget}}}
Household Size: {{{householdSize}}}
Meals per Week: {{{mealsPerWeek}}}
{{#if targetDailyCalories}}Target Daily Calories: {{{targetDailyCalories}}}{{/if}}
{{#if macronutrientTargets}}Macronutrient Targets: {{{macronutrientTargets}}}{{/if}}
{{#if micronutrientPreferences}}Micronutrient Preferences: {{{micronutrientPreferences}}}{{/if}}

Ensure that the meal plan is balanced and healthy.
{{#if allergies}}It is CRITICAL that all meals strictly AVOID any ingredients listed in the allergies: {{{allergies}}}. Double-check this.{{/if}}
{{#if targetDailyCalories}}Attempt to align the total daily calories for each day reasonably close to the user's target of {{{targetDailyCalories}}} calories.{{/if}}
{{#if macronutrientTargets}}Attempt to meet the specified macronutrient targets: {{{macronutrientTargets}}}.{{/if}}
{{#if micronutrientPreferences}}Try to include foods rich in the specified micronutrients: {{{micronutrientPreferences}}}.{{/if}}
Also, provide a categorized shopping list for all the ingredients in the meal plan, including estimated quantities (e.g., "Chicken breast: 1kg", "Sweet potatoes: 2kg", "Olive oil: 250ml"). Consider the household size when estimating quantities.

Output should be in JSON format.

Here's an example of the desired JSON output format:

{
  "mealPlan": [
    {
      "day": "Monday",
      "breakfast": "Oatmeal with berries and nuts",
      "lunch": "Leftover chicken salad sandwich",
      "dinner": "Salmon with roasted vegetables",
      "snacks": "Apple slices with peanut butter"
    },
    {
      "day": "Tuesday",
      "breakfast": "Scrambled eggs with whole-wheat toast",
      "lunch": "Quinoa salad with chickpeas and vegetables",
      "dinner": "Chicken stir-fry with brown rice",
      "snacks": "Greek yogurt with fruit"
    }
  ],
  "groceryList": "Fruits: Berries (200g), Apples (4 for a household of 1, adjust accordingly). \\nVegetables: Assorted roasted vegetables (1kg), Lettuce (1 head), Stir fry mix (500g).\\nGrains: Oatmeal (500g), Whole-wheat bread (1 loaf), Quinoa (200g), Brown rice (250g).\\nProtein: Eggs (1 dozen), Chicken breast (approx. 200g per person for meals it's in, e.g. 1kg for 2 people for 2-3 meals), Salmon fillets (1 per person per meal, e.g., 4 x 150g for 2 people for 2 meals), Greek yogurt (500g), Peanut butter (250g).\\nOther: Nuts (100g), Chickpeas (1 can, 400g)."
}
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
    return output!;
  }
);

