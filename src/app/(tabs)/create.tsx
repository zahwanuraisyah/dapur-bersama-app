import { router } from 'expo-router';

import { RecipeForm } from '@/components/RecipeForm';
import { GuestPrompt, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';

export default function CreateRecipeScreen() {
  const { currentUser, saveRecipe } = useApp();

  if (!currentUser) {
    return (
      <Screen>
        <GuestPrompt
          icon="add-circle-outline"
          title="Share your recipe"
          description="Log in to publish your own recipes and inspire fellow home cooks."
          redirect="/(tabs)/create"
        />
      </Screen>
    );
  }

  return (
    <RecipeForm
      title="Create Recipe"
      submitTitle="Publish Recipe"
      onSubmit={async (input) => {
        const id = await saveRecipe(input);
        router.replace(`/publish-success?id=${id}`);
      }}
    />
  );
}
