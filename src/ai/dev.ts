
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-meal-plan.ts';
import '@/ai/flows/provide-recipe-instructions.ts';
import '@/ai/flows/create-optimized-grocery-list.ts';
import '@/ai/flows/calculate-daily-calories.ts';
import '@/ai/flows/suggest-alternative-meal.ts'; // Added new flow
