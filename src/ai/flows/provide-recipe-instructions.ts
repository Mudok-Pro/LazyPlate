// src/ai/flows/provide-recipe-instructions.ts
'use server';
/**
 * @fileOverview AI agent that provides simple and easy-to-follow recipes for each meal in the plan, including preparation and cooking times.
 *
 * - provideRecipeInstructions - A function that handles the recipe instruction generation process.
 * - ProvideRecipeInstructionsInput - The input type for the provideRecipeInstructions function.
 * - ProvideRecipeInstructionsOutput - The return type for the provideRecipeInstructions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideRecipeInstructionsInputSchema = z.object({
  mealName: z.string().describe('The name of the meal for which to generate instructions.'),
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
  prompt: `You are a recipe generation expert. You take a meal name, a list of ingredients, and the cuisine of the meal and return a simple, easy to follow recipe with preparation and cooking times.

Meal Name: {{{mealName}}}
Ingredients: {{{ingredients}}}
Cuisine: {{{cuisine}}}

Respond with a recipe, prep time, and cook time in the format specified by the schema.  Make sure the prep time and cook time are reasonable for the recipe.

Instructions should be very simple and easy to follow, like you are teaching a child to cook.`,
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
