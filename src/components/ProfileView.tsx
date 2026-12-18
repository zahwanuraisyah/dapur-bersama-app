import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  Avatar,
  ConfirmDialog,
  EmptyState,
  FeaturedRecipeCard,
  PrimaryButton,
  promptLogin,
  Screen,
} from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';
import type { Profile } from '@/lib/types';

export function ProfileView({ profile, own = false }: { profile: Profile; own?: boolean }) {
  const {
    colors, currentUser, recipes, deleteRecipe, preferences, showToast,
    bookmarkedRecipeIds, followedProfileIds, toggleFollow,
  } = useApp();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const userRecipes = recipes.filter((recipe) => recipe.authorId === profile.id);
  const totalLikes = userRecipes.reduce((sum, recipe) => sum + recipe.likesCount, 0);
  const rated = userRecipes.filter((recipe) => recipe.rating);
  const avgRating = rated.length
    ? rated.reduce((sum, recipe) => sum + (recipe.rating ?? 0), 0) / rated.length
    : 0;
  const following = followedProfileIds.includes(profile.id);

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteRecipe(deleteId);
      showToast('Recipe deleted');
    } catch (error) {
      Alert.alert('Failed to delete', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topRow}>
          {!own ? (
            <Pressable
              onPress={() => router.back()}
              style={[styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="arrow-back" size={21} color={colors.text} />
            </Pressable>
          ) : (
            <Text style={[styles.pageTitle, { color: colors.text }]}>My Profile</Text>
          )}
          {own ? (
            <Pressable
              onPress={() => router.push('/settings')}
              style={[styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="settings-outline" size={22} color={colors.text} />
            </Pressable>
          ) : (
            <View style={{ width: 44 }} />
          )}
        </View>

        <View style={styles.identity}>
          <Avatar uri={profile.avatarUrl} name={profile.fullName} size={84} />
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={[styles.name, { color: colors.text }]}>{profile.fullName}</Text>
            {profile.username ? (
              <Text style={{ color: colors.primary, fontFamily: fonts.semibold, fontSize: 13 }}>
                @{profile.username}
              </Text>
            ) : null}
            {profile.city ? (
              <Text style={[styles.meta, { color: colors.muted }]}>⌖ {profile.city}</Text>
            ) : null}
          </View>
        </View>
        <Text style={[styles.bio, { color: colors.muted }]}>
          {profile.bio || 'Home cook sharing everyday recipes with the community.'}
        </Text>

        <View style={[styles.stats, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Stat value={String(userRecipes.length)} label="Recipes" />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Stat value={String(totalLikes)} label="Likes" />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          {own ? (
            <Stat value={String(bookmarkedRecipeIds.length)} label="Saved" />
          ) : (
            <Stat value={avgRating ? avgRating.toFixed(1) : '-'} label="Avg Rating" />
          )}
        </View>

        {own ? (
          <PrimaryButton
            title="Edit Profile"
            variant="secondary"
            icon="pencil-outline"
            onPress={() => router.push('/edit-profile')}
          />
        ) : (
          <PrimaryButton
            title={following ? 'Following' : 'Follow Chef'}
            variant={following ? 'secondary' : 'primary'}
            icon={following ? 'checkmark' : 'person-add-outline'}
            onPress={() =>
              currentUser ? toggleFollow(profile.id) : promptLogin(`/user/${profile.id}`)
            }
          />
        )}

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {own
            ? `My Shared Recipes (${userRecipes.length})`
            : `${profile.fullName.split(' ')[0]}'s Recipes (${userRecipes.length})`}
        </Text>

        {userRecipes.length ? (
          <View style={styles.grid}>
            {userRecipes.map((recipe) => (
              <View key={recipe.id} style={styles.gridItem}>
                <FeaturedRecipeCard recipe={recipe} />
                {own ? (
                  <View style={styles.ownerActions}>
                    <Pressable
                      onPress={() => router.push(`/edit-recipe/${recipe.id}`)}
                      style={[styles.ownerButton, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                      <Ionicons name="pencil-outline" size={15} color={colors.primary} />
                      <Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 12 }}>
                        Edit
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() =>
                        preferences.confirmDelete ? setDeleteId(recipe.id) : confirmDeleteDirect(recipe.id)
                      }
                      style={[styles.ownerButton, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                      <Ionicons name="trash-outline" size={15} color={colors.error} />
                      <Text style={{ color: colors.error, fontFamily: fonts.bold, fontSize: 12 }}>
                        Delete
                      </Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        ) : (
          <EmptyState
            icon="restaurant-outline"
            title="No recipes yet"
            description={
              own
                ? 'Share your first recipe so other home cooks can try it.'
                : 'This chef has not shared any recipes yet.'
            }
            actionTitle={own ? 'Create Recipe' : undefined}
            onAction={own ? () => router.push('/(tabs)/create') : undefined}
          />
        )}
      </ScrollView>
      <ConfirmDialog
        visible={Boolean(deleteId)}
        title="Delete this recipe?"
        description="The recipe, ingredients, steps, and comments will be permanently deleted."
        confirmTitle="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />
    </Screen>
  );

  async function confirmDeleteDirect(id: string) {
    await deleteRecipe(id);
    showToast('Recipe deleted');
  }
}

function Stat({ value, label }: { value: string; label: string }) {
  const { colors } = useApp();
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.muted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 16 },
  topRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44,
  },
  pageTitle: { fontFamily: fonts.display, fontSize: 26 },
  iconButton: {
    width: 44, height: 44, borderRadius: 22, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  name: { fontFamily: fonts.display, fontSize: 25 },
  meta: { fontFamily: fonts.medium, fontSize: 12 },
  bio: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  stats: {
    borderWidth: 1, borderRadius: 20, padding: 18,
    flexDirection: 'row', alignItems: 'center',
  },
  stat: { flex: 1, alignItems: 'center', gap: 3 },
  statValue: { fontFamily: fonts.display, fontSize: 23 },
  statLabel: { fontFamily: fonts.medium, fontSize: 12 },
  divider: { width: 1, height: 42 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 21, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  gridItem: { width: '47.5%', gap: 8 },
  ownerActions: { flexDirection: 'row', gap: 8 },
  ownerButton: {
    flex: 1, minHeight: 38, borderWidth: 1, borderRadius: 999,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5,
  },
});
