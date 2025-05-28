
"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle, Loader2, Replace as ReplaceIcon } from "lucide-react"; // Renamed Replace to ReplaceIcon
import type { UserPreferences, MealIdentifier, AlternativeMeal } from "@/lib/types";
import { suggestAlternativeMeal, type SuggestAlternativeMealInput } from "@/ai/flows/suggest-alternative-meal";

interface AlternativeMealModalProps {
  isOpen: boolean;
  onClose: () => void;
  mealToReplace: MealIdentifier | null;
  userPreferences: UserPreferences | null;
  onMealSelected: (newMealName: string) => void;
}

export function AlternativeMealModal({
  isOpen,
  onClose,
  mealToReplace,
  userPreferences,
  onMealSelected,
}: AlternativeMealModalProps) {
  const [alternatives, setAlternatives] = useState<AlternativeMeal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && mealToReplace && userPreferences) {
      const fetchAlternatives = async () => {
        setIsLoading(true);
        setError(null);
        setAlternatives([]);
        try {
          const input: SuggestAlternativeMealInput = {
            currentMealName: mealToReplace.originalMealName,
            currentMealType: mealToReplace.originalMealType,
            dietaryRestrictions: userPreferences.dietaryRestrictions,
            allergies: userPreferences.allergies,
            cuisinePreferences: userPreferences.cuisinePreferences,
            budget: String(userPreferences.budget),
            householdSize: Number(userPreferences.householdSize),
            // desiredCharacteristics: "quick and easy", // Could be a user input later
            count: 3,
          };
          const result = await suggestAlternativeMeal(input);
          setAlternatives(result.alternatives);
        } catch (err) {
          console.error("Failed to fetch alternative meals:", err);
          const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
          setError(`Sorry, we couldn't find alternatives right now. ${errorMessage}`);
        } finally {
          setIsLoading(false);
        }
      };
      fetchAlternatives();
    }
  }, [isOpen, mealToReplace, userPreferences]);

  const handleSelectAlternative = (mealName: string) => {
    onMealSelected(mealName);
    // onClose(); // Closing is handled by onOpenChange or explicit button
  };
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg md:max-w-xl lg:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl text-primary flex items-center gap-2">
            <ReplaceIcon size={28} /> Replace: {mealToReplace?.originalMealName || "Meal"}
          </DialogTitle>
          <DialogDescription>
            Choose an alternative for "{mealToReplace?.originalMealType || 'this meal'}".
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-grow min-h-0 pr-2">
          {isLoading && (
            <div className="space-y-4 p-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="p-3 opacity-70">
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-2" />
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-16" /> <Skeleton className="h-5 w-20" />
                  </div>
                </Card>
              ))}
            </div>
          )}
          {error && !isLoading && (
            <Alert variant="destructive" className="m-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error Fetching Alternatives</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {!isLoading && !error && alternatives.length === 0 && (
             <p className="p-4 text-center text-muted-foreground">No alternative meals found at the moment. You might want to try regenerating the full plan or adjusting your main preferences.</p>
          )}
          {!isLoading && !error && alternatives.length > 0 && (
            <div className="space-y-3 p-1">
              {alternatives.map((alt, index) => (
                <Card key={index} className="overflow-hidden transition-shadow hover:shadow-lg">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg text-accent">{alt.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {alt.estimatedCookTime && (
                      <p className="text-sm text-muted-foreground">
                        Est. Cook time: {alt.estimatedCookTime}
                      </p>
                    )}
                    {alt.tags && alt.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {alt.tags.map(tag => <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>)}
                      </div>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-3 w-full bg-primary/10 hover:bg-primary/20 text-primary border-primary/50"
                      onClick={() => handleSelectAlternative(alt.name)}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" /> Select this meal
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>

        <DialogFooter className="mt-auto pt-4">
          <Button onClick={onClose} variant="outline">Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
