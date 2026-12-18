import { router, useLocalSearchParams } from 'expo-router';

import { RecipeForm } from '@/components/RecipeForm';
import { EmptyState, Header, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';

export default function EditRecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recipes, currentUser, saveRecipe, showToast } = useApp();
  const recipe = recipes.find((item) => item.id === id);

  if (!recipe || recipe.authorId !== currentUser?.id) {
    return (
      <Screen>
        <Header title="Edit Recipe" />
        <EmptyState
          icon="lock-closed-outline"
          title="Recipe cannot be edited"
          description="Only the recipe author can edit this recipe."
        />
      </Screen>
    );
  }

  return (
    <RecipeForm
      initial={recipe}
      title="Edit Recipe"
      submitTitle="Save Changes"
      onSubmit={async (input) => {
        await saveRecipe(input, recipe.id);
        showToast('Changes saved successfully');
        router.replace(`/recipe/${recipe.id}`);
      }}
    />
  );
}
