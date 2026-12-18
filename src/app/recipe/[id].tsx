import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Avatar,
  ConfirmDialog,
  EmptyState,
  PrimaryButton,
  promptLogin,
  RecipeImage,
  Screen,
} from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';

type DetailTab = 'Overview' | 'Ingredients' | 'Steps' | 'Comments';
const tabs: DetailTab[] = ['Overview', 'Ingredients', 'Steps', 'Comments'];

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    colors, recipes, comments, profileById, categoryById, currentUser,
    bookmarkedRecipeIds, likedRecipeIds, toggleBookmark, toggleLike,
    deleteRecipe, preferences, showToast,
  } = useApp();
  const [checked, setChecked] = useState<string[]>([]);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [tab, setTab] = useState<DetailTab>('Overview');
  const recipe = recipes.find((item) => item.id === id);
  const recipeComments = useMemo(
    () => comments.filter((comment) => comment.recipeId === id).slice(-3),
    [comments, id],
  );

  if (!recipe) {
    return (
      <Screen>
        <EmptyState
          icon="restaurant-outline"
          title="Recipe not found"
          description="This recipe may have been deleted."
          actionTitle="Back to Home"
          onAction={() => router.replace('/(tabs)')}
        />
      </Screen>
    );
  }

  const author = profileById(recipe.authorId);
  const category = categoryById(recipe.categoryId);
  const own = recipe.authorId === currentUser?.id;
  const bookmarked = bookmarkedRecipeIds.includes(recipe.id);
  const liked = likedRecipeIds.includes(recipe.id);
  const like = () =>
    currentUser ? toggleLike(recipe.id) : promptLogin(`/recipe/${recipe.id}`);
  const bookmark = () =>
    currentUser ? toggleBookmark(recipe.id) : promptLogin(`/recipe/${recipe.id}`);

  const remove = async () => {
    try {
      await deleteRecipe(recipe.id);
      showToast('Recipe deleted');
      router.replace('/(tabs)/profile');
    } catch (error) {
      Alert.alert('Failed to delete', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setDeleteVisible(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <RecipeImage uri={recipe.imageUrl} style={styles.hero} />
          <SafeAreaView style={styles.heroActions} edges={['top']}>
            <Pressable onPress={() => router.back()} style={styles.circleButton}>
              <Ionicons name="arrow-back" size={21} color="#211712" />
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 9 }}>
              {own ? (
                <Pressable
                  onPress={() => router.push(`/edit-recipe/${recipe.id}`)}
                  style={[styles.editPill, { backgroundColor: colors.primary }]}>
                  <Ionicons name="pencil-outline" size={15} color="#FFFFFF" />
                  <Text style={{ color: '#FFFFFF', fontFamily: fonts.bold, fontSize: 13 }}>Edit</Text>
                </Pressable>
              ) : null}
              <Pressable onPress={bookmark} style={styles.circleButton}>
                <Ionicons
                  name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={21}
                  color="#211712"
                />
              </Pressable>
              {own ? (
                <Pressable
                  onPress={() =>
                    Alert.alert('My Recipe', 'Choose an action for this recipe.', [
                      { text: 'Edit Recipe', onPress: () => router.push(`/edit-recipe/${recipe.id}`) },
                      {
                        text: 'Delete Recipe',
                        style: 'destructive',
                        onPress: () =>
                          preferences.confirmDelete ? setDeleteVisible(true) : remove(),
                      },
                      { text: 'Cancel', style: 'cancel' },
                    ])
                  }
                  style={styles.circleButton}>
                  <Ionicons name="ellipsis-vertical" size={21} color="#211712" />
                </Pressable>
              ) : null}
            </View>
          </SafeAreaView>
          <View style={styles.heroBadges}>
            <View style={[styles.badge, { backgroundColor: colors.surface }]}>
              <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 11 }}>
                {category?.name ?? 'Recipe'}
              </Text>
            </View>
            {recipe.recommended ? (
              <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                <Text style={{ color: '#FFFFFF', fontFamily: fonts.bold, fontSize: 11 }}>
                  POPULAR
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.text }]}>{recipe.title}</Text>
            {recipe.rating ? (
              <View style={styles.rating}>
                <Ionicons name="star" size={17} color={colors.caramel} />
                <Text style={{ color: colors.text, fontFamily: fonts.bold }}>
                  {recipe.rating.toFixed(1)}
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.description, { color: colors.muted }]}>{recipe.description}</Text>

          <View style={styles.counts}>
            <Pressable onPress={like} style={styles.count}>
              <Ionicons
                name={liked ? 'heart' : 'heart-outline'}
                size={19}
                color={liked ? colors.error : colors.muted}
              />
              <Text style={[styles.meta, { color: colors.muted }]}>{recipe.likesCount} likes</Text>
            </Pressable>
            <Pressable onPress={bookmark} style={styles.count}>
              <Ionicons
                name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={bookmarked ? colors.primary : colors.muted}
              />
              <Text style={[styles.meta, { color: colors.muted }]}>
                {recipe.savesCount ?? 0} saves
              </Text>
            </Pressable>
            <Pressable onPress={() => router.push(`/comments/${recipe.id}`)} style={styles.count}>
              <Ionicons name="chatbubble-outline" size={18} color={colors.muted} />
              <Text style={[styles.meta, { color: colors.muted }]}>
                {recipe.commentsCount} comments
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => author && router.push(`/user/${author.id}`)}
            style={[styles.author, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Avatar uri={author?.avatarUrl} name={author?.fullName ?? 'D'} size={48} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.authorName, { color: colors.text }]}>{author?.fullName}</Text>
              <Text style={[styles.meta, { color: colors.muted }]}>
                {author?.city ? `${author.city} • ` : ''}Tap to view profile
              </Text>
            </View>
            <Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 13 }}>
              View Chef
            </Text>
          </Pressable>

          <View style={[styles.tabBar, { borderBottomColor: colors.border }]}>
            {tabs.map((item) => (
              <Pressable key={item} onPress={() => setTab(item)} style={styles.tab}>
                <Text
                  style={{
                    color: tab === item ? colors.primary : colors.muted,
                    fontFamily: tab === item ? fonts.bold : fonts.medium,
                    fontSize: 13,
                  }}>
                  {item}
                </Text>
                {tab === item ? (
                  <View style={[styles.tabUnderline, { backgroundColor: colors.primary }]} />
                ) : null}
              </Pressable>
            ))}
          </View>

          {tab === 'Overview' ? (
            <>
              <View style={styles.facts}>
                <Fact icon="time-outline" label="Prep Time" value={`${recipe.prepMinutes} min`} />
                <Fact icon="flame-outline" label="Cook Time" value={`${recipe.cookMinutes} min`} />
                <Fact icon="people-outline" label="Servings" value={`${recipe.servings} portions`} />
                <Fact icon="speedometer-outline" label="Difficulty" value={recipe.difficulty} />
              </View>
              <View style={styles.overviewButtons}>
                <View style={{ flex: 1 }}>
                  <PrimaryButton
                    title={`View ${recipe.ingredients.length} Ingredients`}
                    variant="secondary"
                    onPress={() => setTab('Ingredients')}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <PrimaryButton title="Start Cooking" onPress={() => setTab('Steps')} />
                </View>
              </View>
            </>
          ) : null}

          {tab === 'Ingredients' ? (
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {recipe.ingredients.map((ingredient) => {
                const active = checked.includes(ingredient.id);
                return (
                  <Pressable
                    key={ingredient.id}
                    onPress={() =>
                      setChecked(
                        active
                          ? checked.filter((item) => item !== ingredient.id)
                          : [...checked, ingredient.id],
                      )
                    }
                    style={styles.ingredient}>
                    <Ionicons
                      name={active ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={active ? colors.primary : colors.muted}
                    />
                    <Text
                      style={[
                        styles.ingredientName,
                        {
                          color: active ? colors.muted : colors.text,
                          textDecorationLine: active ? 'line-through' : 'none',
                        },
                      ]}>
                      {ingredient.name}
                    </Text>
                    <Text style={[styles.meta, { color: colors.muted }]}>
                      {ingredient.quantity} {ingredient.unit}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {tab === 'Steps' ? (
            <View style={{ gap: 12 }}>
              {recipe.steps.map((step, index) => (
                <View
                  key={step.id}
                  style={[styles.stepCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                    <Text style={{ color: colors.onPrimary, fontFamily: fonts.bold }}>{index + 1}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 10 }}>
                    <Text style={[styles.stepText, { color: colors.text }]}>{step.description}</Text>
                    {step.imageUrl ? <RecipeImage uri={step.imageUrl} style={styles.stepImage} /> : null}
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {tab === 'Comments' ? (
            <>
              {recipeComments.length ? (
                <View style={{ gap: 10 }}>
                  {recipeComments.map((comment) => {
                    const commenter = profileById(comment.authorId);
                    return (
                      <View
                        key={comment.id}
                        style={[styles.comment, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <Avatar uri={commenter?.avatarUrl} name={commenter?.fullName ?? 'D'} size={38} />
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.authorName, { color: colors.text }]}>
                            {commenter?.fullName}
                          </Text>
                          <Text style={[styles.commentText, { color: colors.muted }]}>{comment.body}</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Text style={{ color: colors.muted, fontFamily: fonts.regular }}>
                  No comments yet. Be the first to share your thoughts.
                </Text>
              )}
              <PrimaryButton
                title="Write a Comment"
                variant="secondary"
                icon="chatbubble-outline"
                onPress={() =>
                  currentUser
                    ? router.push(`/comments/${recipe.id}`)
                    : promptLogin(`/comments/${recipe.id}`)
                }
              />
            </>
          ) : null}
        </View>
      </ScrollView>
      <ConfirmDialog
        visible={deleteVisible}
        title="Delete this recipe?"
        description="The recipe, ingredients, steps, and comments will be permanently deleted."
        confirmTitle="Delete"
        onCancel={() => setDeleteVisible(false)}
        onConfirm={remove}
      />
    </View>
  );
}

function Fact({
  icon, label, value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  const { colors } = useApp();
  return (
    <View style={[styles.fact, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Ionicons name={icon} size={21} color={colors.primary} />
      <Text style={[styles.meta, { color: colors.muted }]}>{label}</Text>
      <Text style={[styles.factValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 36 },
  hero: { width: '100%', height: 330 },
  heroActions: {
    position: 'absolute', top: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingTop: 12,
    flexDirection: 'row', justifyContent: 'space-between',
  },
  circleButton: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center', justifyContent: 'center',
  },
  editPill: {
    height: 44, borderRadius: 22, paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  heroBadges: {
    position: 'absolute', left: 20, bottom: 16,
    flexDirection: 'row', gap: 8,
  },
  badge: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  body: { padding: 20, gap: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  title: { flex: 1, fontFamily: fonts.display, fontSize: 30, lineHeight: 37 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 6 },
  description: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23 },
  counts: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  count: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 32 },
  author: {
    borderWidth: 1, borderRadius: 18, padding: 13,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  authorName: { fontFamily: fonts.bold, fontSize: 14 },
  meta: { fontFamily: fonts.medium, fontSize: 12 },
  tabBar: {
    flexDirection: 'row', borderBottomWidth: 1, justifyContent: 'space-between',
  },
  tab: { paddingVertical: 10, alignItems: 'center' },
  tabUnderline: { height: 3, borderRadius: 2, alignSelf: 'stretch', marginTop: 8 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  fact: {
    width: '48.5%', borderWidth: 1, borderRadius: 16, padding: 14,
    alignItems: 'center', gap: 4,
  },
  factValue: { fontFamily: fonts.bold, fontSize: 15 },
  overviewButtons: { flexDirection: 'row', gap: 12 },
  card: { borderWidth: 1, borderRadius: 18, padding: 8 },
  ingredient: { minHeight: 50, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 11 },
  ingredientName: { flex: 1, fontFamily: fonts.medium, fontSize: 14 },
  stepCard: { borderWidth: 1, borderRadius: 18, padding: 15, flexDirection: 'row', gap: 13 },
  stepNumber: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22 },
  stepImage: { width: '100%', height: 170, borderRadius: 14 },
  comment: { borderWidth: 1, borderRadius: 16, padding: 13, flexDirection: 'row', gap: 11 },
  commentText: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, marginTop: 3 },
});
