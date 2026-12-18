import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  Avatar,
  CompactRecipeCard,
  EmptyState,
  LoadingSkeleton,
  promptLogin,
  Screen,
} from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';

const categoryColors = ['#F59E0B', '#F97316', '#0EA5E9', '#EC4899', '#8B5CF6', '#EF4444', '#22C55E', '#16A34A'];

export default function HomeScreen() {
  const {
    colors, currentUser, categories, recipes, loadingRemote, remoteError,
    refreshRemote, isSupabaseConfigured,
  } = useApp();
  const [categoryId, setCategoryId] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(
    () => (categoryId === 'all' ? recipes : recipes.filter((r) => r.categoryId === categoryId)),
    [categoryId, recipes],
  );
  const latest = [...filtered]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 8);
  const firstName = currentUser?.fullName.split(' ')[0];
  const openCreate = () =>
    currentUser ? router.push('/(tabs)/create') : promptLogin('/(tabs)/create');

  const refresh = async () => {
    setRefreshing(true);
    await refreshRemote();
    setRefreshing(false);
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: colors.muted }]}>
              Welcome to Dapur Bersama
            </Text>
            <Text style={[styles.name, { color: colors.text }]}>
              {currentUser ? `Hi, Chef ${firstName}!` : 'Hi, Guest!'}
            </Text>
          </View>
          {currentUser ? (
            <Pressable onPress={() => router.push('/(tabs)/profile')}>
              <Avatar uri={currentUser.avatarUrl} name={currentUser.fullName} size={50} />
            </Pressable>
          ) : (
            <Pressable
              onPress={() => promptLogin('/(tabs)')}
              style={[styles.loginButton, { backgroundColor: colors.primary }]}>
              <Text style={{ color: colors.onPrimary, fontFamily: fonts.bold, fontSize: 13 }}>
                Log In
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.searchRow}>
          <Pressable
            onPress={() => router.push('/(tabs)/search')}
            style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="search-outline" size={20} color={colors.muted} />
            <Text style={{ flex: 1, color: colors.muted, fontFamily: fonts.regular }}>
              Search recipes, ingredients...
            </Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Filter recipes"
            onPress={() => router.push('/(tabs)/search')}
            style={[styles.filterButton, { backgroundColor: colors.primary }]}>
            <Ionicons name="options-outline" size={22} color="#FFFFFF" />
          </Pressable>
        </View>

        {loadingRemote && isSupabaseConfigured ? <LoadingSkeleton /> : null}
        {remoteError ? (
          <EmptyState
            icon="cloud-offline-outline"
            title="Failed to load recipes"
            description={remoteError}
            actionTitle="Try Again"
            onAction={refreshRemote}
          />
        ) : null}

        <View style={[styles.banner, { backgroundColor: colors.primary }]}>
          <Text style={styles.bannerLabel}>COMMUNITY KITCHEN</Text>
          <Text style={styles.bannerTitle}>Share your best recipe</Text>
          <Text style={styles.bannerText}>
            Inspire home cooks with your favorite dish.
          </Text>
          <Pressable onPress={openCreate} style={styles.bannerButton}>
            <Text style={[styles.bannerButtonText, { color: colors.primaryDark }]}>
              Create Recipe
            </Text>
          </Pressable>
        </View>

        <View style={styles.categoryGrid}>
          {categories.map((category, index) => {
            const active = categoryId === category.id;
            const tint = categoryColors[index % categoryColors.length];
            return (
              <Pressable
                key={category.id}
                onPress={() => setCategoryId(active ? 'all' : category.id)}
                style={[
                  styles.categoryTile,
                  {
                    backgroundColor: active ? colors.sageSoft : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Ionicons
                  name={category.icon as keyof typeof Ionicons.glyphMap}
                  size={24}
                  color={tint}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    color: active ? colors.primary : colors.text,
                    fontFamily: active ? fonts.bold : fonts.medium,
                    fontSize: 11,
                  }}>
                  {category.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {filtered.length === 0 && !loadingRemote ? (
          <EmptyState
            icon="restaurant-outline"
            title="No recipes yet"
            description="There are no recipes in this category yet. Be the first to share one."
            actionTitle="Create Recipe"
            onAction={openCreate}
          />
        ) : (
          <>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Latest Recipes</Text>
              <Pressable onPress={() => router.push('/(tabs)/search')}>
                <Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 13 }}>
                  See All
                </Text>
              </Pressable>
            </View>
            <View style={{ gap: 12 }}>
              {latest.map((recipe) => (
                <CompactRecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 32, gap: 18 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  loginButton: {
    minHeight: 42, borderRadius: 999, paddingHorizontal: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  greeting: { fontFamily: fonts.medium, fontSize: 13 },
  name: { fontFamily: fonts.display, fontSize: 27, marginTop: 2 },
  searchRow: { flexDirection: 'row', gap: 10 },
  search: {
    flex: 1, minHeight: 54, borderWidth: 1, borderRadius: 16,
    paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  filterButton: {
    width: 54, height: 54, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  banner: { borderRadius: 24, padding: 20, gap: 7, overflow: 'hidden' },
  bannerLabel: { color: '#FFE4CC', fontFamily: fonts.bold, fontSize: 11, letterSpacing: 1 },
  bannerTitle: { color: '#FFFFFF', fontFamily: fonts.display, fontSize: 26, lineHeight: 32 },
  bannerText: { color: '#FFF1E4', fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
  bannerButton: {
    alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderRadius: 999,
    paddingHorizontal: 16, paddingVertical: 9, marginTop: 6,
  },
  bannerButtonText: { fontFamily: fonts.bold, fontSize: 13 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  categoryTile: {
    width: '22.8%', minHeight: 78, borderWidth: 1, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 4,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontFamily: fonts.display, fontSize: 22 },
});
