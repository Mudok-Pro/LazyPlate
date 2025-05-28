
// src/ai/flows/provide-recipe-instructions.ts
'use server';
/**
 * @fileOverview AI agent that provides simple and easy-to-follow recipes for each meal in the plan, including preparation and cooking times, and estimated nutritional information.
 *
 * - provideRecipeInstructions - A function that handles the recipe instruction generation process.
 * - ProvideRecipeInstructionsInput - The input type for the provideRecipeInstructions function.
 * - ProvideRecipeInstructionsOutput - The return type for the provideRecipeInstructions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideRecipeInstructionsInputSchema = z.object({
  mealName: z.string().describe('The name of the meal for which to generate instructions.'),
  mealType: z.string().describe('The type of the meal (e.g., "Meal 1", "Pre-workout Meal", "Snack"). This provides context for the recipe style.'),
  ingredients: z.string().describe('A comma separated list of ingredients required for the meal.'),
  cuisine: z.string().describe('The cuisine of the meal.'),
});
export type ProvideRecipeInstructionsInput = z.infer<
  typeof ProvideRecipeInstructionsInputSchema
>;

const ProvideRecipeInstructionsOutputSchema = z.object({
  recipeName: z.string().describe('The name of the recipe.'),
  prepTime: z.string().describe('The preparation time for the recipe (e.g., "15 minutes").'),
  cookTime: z.string().describe('The cooking time for the recipe (e.g., "20 minutes").'),
  instructions: z
    .string()
    .describe('Simple, easy-to-follow instructions for preparing the meal.'),
  estimatedCalories: z.number().optional().describe('An estimated calorie count for the meal.'),
  estimatedMacronutrients: z.string().optional().describe('Estimated macronutrients for the meal (e.g., "P: 30g, C: 50g, F: 15g" or "Protein: 30g, Carbs: 50g, Fat: 15g").')
});
export type ProvideRecipeInstructionsOutput = z.infer<
  typeof ProvideRecipeInstructionsOutputSchema
>;

export async function provideRecipeInstructions(
  input: ProvideRecipeInstructionsInput
): Promise<ProvideRecipeInstructionsOutput> {
  return provideRecipeInstructionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'provideRecipeInstructionsPrompt',
  input: {schema: ProvideRecipeInstructionsInputSchema},
  output: {schema: ProvideRecipeInstructionsOutputSchema},
  prompt: `You are a recipe generation expert. You take a meal name, its type (e.g., "Meal 1", "Pre-workout Meal"), a list of ingredients, and the cuisine of the meal, then return a simple, easy-to-follow recipe with preparation and cooking times.

Meal Name: {{{mealName}}}
Meal Type: {{{mealType}}}
Ingredients: {{{ingredients}}}
Cuisine: {{{cuisine}}}

Instructions should be very simple and easy to follow, like you are teaching a child to cook.
If the Meal Type is "Pre-workout Meal" or "Post-workout Meal", aim for recipes that are generally quicker to prepare or simpler, fitting for workout nutrition.
For "Snack" type meals, keep recipes very simple or suggest ready-to-eat options if applicable.

Additionally, provide an estimated calorie count for the meal (as a number) and an approximation of its macronutrient content (e.g., "Protein: 30g, Carbs: 50g, Fat: 15g" or "P:30g C:50g F:15g"). These are estimates.

Respond with a recipe, prep time, cook time, estimated calories, and estimated macronutrients in the format specified by the schema. Make sure the prep time and cook time are reasonable for the recipe and its type.`,
});

const provideRecipeInstructionsFlow = ai.defineFlow(
  {
    name: 'provideRecipeInstructionsFlow',
    inputSchema: ProvideRecipeInstructionsInputSchema,
    outputSchema: ProvideRecipeInstructionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
