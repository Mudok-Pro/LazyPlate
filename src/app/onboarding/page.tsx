import { UserPreferencesForm } from "@/components/forms/UserPreferencesForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function OnboardingPage() {
  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">Customize Your Meal Plan</CardTitle>
          <CardDescription className="text-lg text-muted-foreground pt-2">
            Update your meal preferences below. Your new plan will reflect these changes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UserPreferencesForm />
        </CardContent>
      </Card>
    </div>
  );
}
