
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { UserPreferences, MealPlanData, MealContextForRecipe, DailyMealPlan, MealIdentifier, AlternativeMeal } from "@/lib/types";
import { generateMealPlan } from "@/ai/flows/generate-meal-plan.ts";
import { MealCard } from "@/components/meal-plan/MealCard";
import { RecipeModal } from "@/components/meal-plan/RecipeModal";
import { GroceryListDisplay } from "@/components/meal-plan/GroceryListDisplay";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, CheckCircle2, RotateCw, Edit3, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlternativeMealModal } from "@/components/meal-plan/AlternativeMealModal"; // New import

export default function MealPlanPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);
  const [mealPlanData, setMealPlanData] = useState<MealPlanData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);
  const [selectedMealContext, setSelectedMealContext] = useState<MealContextForRecipe | null>(null);

  // State for AlternativeMealModal
  const [isAlternativeModalOpen, setIsAlternativeModalOpen] = useState(false);
  const [mealToReplaceContext, setMealToReplaceContext] = useState<MealIdentifier | null>(null);


  const fetchMealPlan = useCallback(async (preferences: UserPreferences) => {
    setIsLoading(true);
    setError(null);
    // setMealPlanData(null); // Keep old plan while loading new one for better UX
    try {
      const plan = await generateMealPlan({
        dietaryRestrictions: preferences.dietaryRestrictions,
        allergies: preferences.allergies,
        cuisinePreferences: preferences.cuisinePreferences,
        budget: String(preferences.budget), 
        householdSize: Number(preferences.householdSize),
        numberOfDays: Number(preferences.numberOfDays),
        mealsPerDay: Number(preferences.mealsPerDay),
        includeWorkoutMeals: preferences.includeWorkoutMeals,
        targetDailyCalories: preferences.targetDailyCalories,
        macronutrientTargets: preferences.macronutrientTargets,
        micronutrientPreferences: preferences.micronutrientPreferences,
      });
      setMealPlanData(plan);
    } catch (err) {
      console.error("Failed to generate meal plan:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      setError(`Oops! We couldn't generate your meal plan. ${errorMessage}. Please try again or check your AI service quota.`);
      toast({
        title: "Error Generating Plan",
        description: `There was an issue creating your meal plan: ${errorMessage}`,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const storedPrefs = localStorage.getItem("userPreferences");
    if (storedPrefs) {
      const prefs = JSON.parse(storedPrefs) as UserPreferences;
      const completePrefs: UserPreferences = {
        ...prefs,
        numberOfDays: prefs.numberOfDays || 7,
        mealsPerDay: prefs.mealsPerDay || 3,
        includeWorkoutMeals: !!prefs.includeWorkoutMeals, // ensure boolean
      };
      setUserPreferences(completePrefs);
      fetchMealPlan(completePrefs);
    } else {
      router.replace("/onboarding");
    }
  }, [router, fetchMealPlan]);

  const handleViewRecipe = (mealContext: MealContextForRecipe) => {
    setSelectedMealContext(mealContext);
    setIsRecipeModalOpen(true);
  };

  const handleConfirmPlan = () => {
    toast({
      title: "Meal Plan Confirmed!",
      description: "Your delicious week of meals is locked in. Enjoy!",
      action: <CheckCircle2 className="text-green-500"/>,
    });
  };

  const handleRegeneratePlan = () => {
    if (userPreferences) {
      toast({
        title: "Regenerating Plan...",
        description: "Hold tight, we're cooking up a new plan for you!",
      });
      fetchMealPlan(userPreferences);
    }
  };

  const handleEditPreferences = () => {
    router.push("/onboarding");
  };

  // Handlers for meal replacement
  const handleOpenAlternativeModal = (day: string, mealIndex: number, originalMealName: string, originalMealType: string) => {
    setMealToReplaceContext({ day, mealIndex, originalMealName, originalMealType });
    setIsAlternativeModalOpen(true);
  };

  const handleMealReplacement = (newMealName: string) => {
    if (!mealPlanData || !mealToReplaceContext) return;

    const { day: targetDay, mealIndex: targetMealIndex } = mealToReplaceContext;

    const updatedMealPlan = mealPlanData.mealPlan.map(dailyPlan => {
      if (dailyPlan.day === targetDay) {
        const updatedMeals = dailyPlan.meals.map((meal, index) => {
          if (index === targetMealIndex) {
            return { ...meal, name: newMealName };
          }
          return meal;
        });
        return { ...dailyPlan, meals: updatedMeals };
      }
      return dailyPlan;
    });

    setMealPlanData(prevData => ({
      ...prevData!,
      mealPlan: updatedMealPlan,
    }));

    toast({
      title: "Meal Swapped!",
      description: `"${mealToReplaceContext.originalMealName}" has been replaced with "${newMealName}".`,
      action: <Info className="text-blue-500"/>
    });
    toast({
      title: "Grocery List Note",
      description: "Your grocery list might be outdated. Regenerate the full plan for an updated list if needed.",
      variant: "default",
      duration: 7000,
    });
    setIsAlternativeModalOpen(false); // Close modal after selection
  };


  if (!userPreferences && isLoading) { // Initial loading state for preferences
    return (
      <div className="container mx-auto py-8 px-4 space-y-6">
        <Skeleton className="h-12 w-1/2 mx-auto" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-lg" />)}
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-primary">Your Meal Plan</h1>
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleEditPreferences} variant="outline" disabled={isLoading}>
            <Edit3 className="w-4 h-4 mr-2" />
            Edit Preferences
          </Button>
          <Button onClick={handleRegeneratePlan} variant="secondary" disabled={isLoading}>
            <RotateCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Regenerate Plan
          </Button>
          <Button onClick={handleConfirmPlan} className="bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isLoading || !mealPlanData}>
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Confirm Plan
          </Button>
        </div>
      </div>

      {userPreferences && (
        <Card className="mb-8 bg-card/80 shadow-md">
          <CardHeader>
            <CardTitle className="text-xl text-accent">Current Preferences</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2">
            <p><strong>Diet:</strong> {userPreferences.dietaryRestrictions}</p>
            <p><strong>Cuisine:</strong> {userPreferences.cuisinePreferences}</p>
            <p><strong>Budget:</strong> {userPreferences.budget}</p>
            <p><strong>Household:</strong> {userPreferences.householdSize} person(s)</p>
            <p><strong>Plan Duration:</strong> {userPreferences.numberOfDays} day(s)</p>
            <p><strong>Meals/Day:</strong> {userPreferences.mealsPerDay}</p>
            <p><strong>Workout Meals:</strong> {userPreferences.includeWorkoutMeals ? "Included" : "Not Included"}</p>
            {userPreferences.allergies && <p><strong>Allergies:</strong> {userPreferences.allergies}</p>}
            {userPreferences.targetDailyCalories && <p><strong>Calories:</strong> ~{userPreferences.targetDailyCalories} kcal/day</p>}
            {userPreferences.macronutrientTargets && <p className="sm:col-span-1 md:col-span-1"><strong>Macro Targets:</strong> {userPreferences.macronutrientTargets}</p>}
            {userPreferences.micronutrientPreferences && <p className="sm:col-span-1 md:col-span-1"><strong>Micronutrients:</strong> {userPreferences.micronutrientPreferences}</p>}
          </CardContent>
        </Card>
      )}

      {isLoading && !error && ( // Loading indicator for meal plan generation
         <div className="space-y-6">
           <Alert>
             <AlertCircle className="h-4 w-4" />
             <AlertTitle>Generating Your Meal Plan...</AlertTitle>
             <AlertDescription>
               Our AI chefs are crafting a personalized plan based on your preferences. This might take a moment.
             </AlertDescription>
           </Alert>
           { mealPlanData ? ( // Show existing plan slightly dimmed if available
             <div className="opacity-60 space-y-8">
                {mealPlanData.groceryList && (
                  <Card><CardContent className="p-6"><GroceryListDisplay groceryList={mealPlanData.groceryList} /></CardContent></Card>
                )}
                <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Daily Meals (Updating...)</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {mealPlanData.mealPlan.map((dailyPlan: DailyMealPlan, idx: number) => (
                    <MealCard 
                      key={`${dailyPlan.day}-${idx}-loading`}
                      dailyPlan={dailyPlan} 
                      onViewRecipe={handleViewRecipe}
                      onReplaceMealRequest={handleOpenAlternativeModal}
                      cuisinePreference={userPreferences?.cuisinePreferences || "any"}
                    />
                  ))}
                </div>
             </div>
           ) : ( // Skeletons if no prior plan data exists
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Skeleton className="h-96 w-full rounded-lg" />
                  <Skeleton className="h-96 w-full rounded-lg" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
                {[...Array(userPreferences?.numberOfDays || 3)].map((_, i) => <Skeleton key={i} className="h-80 w-full rounded-lg" />)}
              </div>
            </>
           )}
         </div>
      )}

      {error && !isLoading && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error} You can try regenerating the plan or <a href="/onboarding" className="underline">update your preferences</a>.</AlertDescription>
        </Alert>
      )}

      {!isLoading && mealPlanData && mealPlanData.mealPlan && (
        <div className="space-y-8">
          {mealPlanData.groceryList && (
            <Card>
              <CardContent className="p-6">
                <GroceryListDisplay groceryList={mealPlanData.groceryList} />
              </CardContent>
            </Card>
          )}
          
          <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Daily Meals</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {mealPlanData.mealPlan.map((dailyPlan: DailyMealPlan, idx: number) => (
              <MealCard 
                key={`${dailyPlan.day}-${idx}`} 
                dailyPlan={dailyPlan} 
                onViewRecipe={handleViewRecipe}
                onReplaceMealRequest={handleOpenAlternativeModal}
                cuisinePreference={userPreferences?.cuisinePreferences || "any"}
              />
            ))}
          </div>
        </div>
      )}
      
      {selectedMealContext && userPreferences && (
        <RecipeModal
          isOpen={isRecipeModalOpen}
          onClose={() => setIsRecipeModalOpen(false)}
          mealContext={selectedMealContext}
        />
      )}

      {/* Alternative Meal Modal */}
      {mealToReplaceContext && userPreferences && (
        <AlternativeMealModal
          isOpen={isAlternativeModalOpen}
          onClose={() => setIsAlternativeModalOpen(false)}
          mealToReplace={mealToReplaceContext}
          userPreferences={userPreferences}
          onMealSelected={handleMealReplacement}
        />
      )}
    </div>
  );
}
