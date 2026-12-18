import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chip, CompactRecipeCard, EmptyState, GuestPrompt, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';

export default function FavoritesScreen() {
  const { colors, currentUser, recipes, bookmarkedRecipeIds, categories } = useApp();
  const [categoryId, setCategoryId] = useState('all');
  const favorites = useMemo(
    () =>
      recipes
        .filter((recipe) => bookmarkedRecipeIds.includes(recipe.id))
        .filter((recipe) => categoryId === 'all' || recipe.categoryId === categoryId),
    [bookmarkedRecipeIds, categoryId, recipes],
  );

  if (!currentUser) {
    return (
      <Screen>
        <GuestPrompt
          icon="heart-outline"
          title="Save your favorite recipes"
          description="Log in to see the recipes you saved and find them again anytime."
          redirect="/(tabs)/favorites"
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>My Favorites</Text>
        <Text style={[styles.description, { color: colors.muted }]}>
          Recipes you saved to cook again.
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip label={`All (${bookmarkedRecipeIds.length})`} active={categoryId === 'all'} onPress={() => setCategoryId('all')} />
          {categories.map((category) => (
            <Chip
              key={category.id}
              label={category.name}
              active={categoryId === category.id}
              onPress={() => setCategoryId(category.id)}
            />
          ))}
        </ScrollView>
        {favorites.length ? (
          <View style={{ gap: 12 }}>
            {favorites.map((recipe) => (
              <CompactRecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </View>
        ) : (
          <EmptyState
            icon="bookmark-outline"
            title="No favorite recipes yet"
            description="Save recipes you love so you can find them again easily."
            actionTitle="Explore Recipes"
            onAction={() => router.push('/(tabs)')}
          />
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 16 },
  title: { fontFamily: fonts.display, fontSize: 30 },
  description: { fontFamily: fonts.regular, fontSize: 14 },
  chips: { gap: 8, paddingRight: 8 },
});
