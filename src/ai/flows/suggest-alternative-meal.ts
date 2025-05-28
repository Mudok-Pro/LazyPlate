
'use server';
/**
 * @fileOverview Suggests alternative meals based on user preferences and the meal to be replaced.
 *
 * - suggestAlternativeMeal - A function that suggests alternative meals.
 * - SuggestAlternativeMealInput - The input type for the function.
 * - SuggestAlternativeMealOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { AlternativeMeal } from '@/lib/types';

const SuggestAlternativeMealInputSchema = z.object({
  currentMealName: z.string().describe('The name of the meal to be replaced.'),
  currentMealType: z.string().describe('The type of the meal to be replaced (e.g., "Meal 1", "Snack").'),
  dietaryRestrictions: z.string().describe('User dietary restrictions (e.g., vegan, gluten-free).'),
  allergies: z.string().optional().describe('A comma-separated list of food allergies. Alternatives must strictly avoid these.'),
  cuisinePreferences: z.string().describe('User cuisine preferences (e.g., Italian, Mexican).'),
  budget: z.string().describe('User budget (low, medium, high, any).'),
  householdSize: z.number().describe('Number of people in the household.'),
  reasonForReplacement: z.string().optional().describe('Optional reason why the user wants to replace the meal (e.g., "too complex", "don_t have ingredients").'),
  desiredCharacteristics: z.string().optional().describe('Optional desired characteristics for the replacement meal (e.g., "quick (under 30 mins)", "easy to prepare", "uses ingredients I likely have").'),
  count: z.number().min(1).max(5).default(3).describe('Number of alternative suggestions to provide.')
});
export type SuggestAlternativeMealInput = z.infer<typeof SuggestAlternativeMealInputSchema>;

const SuggestAlternativeMealOutputSchema = z.object({
  alternatives: z.array(
    z.object({
      name: z.string().describe('Name of the alternative meal suggestion.'),
      estimatedCookTime: z.string().optional().describe('Estimated cooking time (e.g., "25 minutes").'),
      tags: z.array(z.string()).optional().describe('Descriptive tags (e.g., ["Quick", "Easy", "High Protein"]).')
    })
  ).describe('A list of alternative meal suggestions.')
});
export type SuggestAlternativeMealOutput = z.infer<typeof SuggestAlternativeMealOutputSchema>;


export async function suggestAlternativeMeal(input: SuggestAlternativeMealInput): Promise<SuggestAlternativeMealOutput> {
  return suggestAlternativeMealFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestAlternativeMealPrompt',
  input: {schema: SuggestAlternativeMealInputSchema},
  output: {schema: SuggestAlternativeMealOutputSchema},
  prompt: `You are a helpful meal planning assistant. The user wants to replace a meal in their plan.
Suggest {{{count}}} alternative meal options.

The meal to replace is: "{{{currentMealName}}}" (Type: {{{currentMealType}}}).
{{#if reasonForReplacement}}Reason for replacement: {{{reasonForReplacement}}}{{/if}}
{{#if desiredCharacteristics}}Desired characteristics for the new meal: {{{desiredCharacteristics}}}{{/if}}

User Preferences:
- Dietary Restrictions: {{{dietaryRestrictions}}}
{{#if allergies}}- Allergies (Strictly Avoid): {{{allergies}}}{{/if}}
- Cuisine Preferences: {{{cuisinePreferences}}}
- Budget: {{{budget}}}
- Household Size: {{{householdSize}}}

Instructions for Alternatives:
1. Alternatives MUST adhere to the user's dietary restrictions and allergies.
2. Alternatives should ideally align with cuisine preferences and budget.
3. Consider the original meal type (e.g., if it's a "Snack", suggest other snacks; if it's "Meal 1" (often breakfast), suggest similar meal types).
4. If "desiredCharacteristics" are provided (like "quick" or "easy"), prioritize meals matching these.
5. Ensure alternatives are genuinely different from '{{{currentMealName}}}'.
6. Provide the name, an estimated cook time (e.g., "30 minutes"), and 1-2 relevant tags (e.g., "Quick", "Vegetarian", "High-Protein") for each alternative.

Output JSON with {{{count}}} alternatives in the 'alternatives' array.
Example format for one alternative:
{
  "name": "Quick Chickpea Salad Sandwich",
  "estimatedCookTime": "15 minutes",
  "tags": ["Quick", "Vegetarian"]
}
`,
});

const suggestAlternativeMealFlow = ai.defineFlow(
  {
    name: 'suggestAlternativeMealFlow',
    inputSchema: SuggestAlternativeMealInputSchema,
    outputSchema: SuggestAlternativeMealOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output || !output.alternatives || !Array.isArray(output.alternatives)) {
      console.warn("AI did not return valid alternatives. Output was:", JSON.stringify(output));
      // Fallback strategy: provide a generic helpful message or a very simple default
      return { alternatives: [{ name: "Unable to fetch suggestions now. Try a simple salad or fruit.", estimatedCookTime: "5 minutes", tags: ["Easy"] }] };
    }
    if (output.alternatives.length === 0 && input.count > 0) {
       return { alternatives: [{ name: "No specific suggestions found. How about a classic grilled cheese?", estimatedCookTime: "10 minutes", tags: ["Simple"] }] };
    }
    return output;
  }
);
