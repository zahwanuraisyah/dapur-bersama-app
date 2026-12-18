import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Chip, CompactRecipeCard, EmptyState, PrimaryButton, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';
import type { Difficulty } from '@/lib/types';

const timeOptions = [
  { id: 'all', label: 'Any time', min: 0, max: Infinity },
  { id: 'under15', label: 'Under 15 min', min: 0, max: 15 },
  { id: '15-30', label: '15-30 min', min: 15, max: 30 },
  { id: '31-60', label: '31-60 min', min: 31, max: 60 },
  { id: 'over60', label: 'Over 60 min', min: 61, max: Infinity },
];
const difficulties: ('All' | Difficulty)[] = ['All', 'Easy', 'Medium', 'Hard'];

export default function SearchScreen() {
  const { colors, recipes, categories, preferences } = useApp();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [timeId, setTimeId] = useState('all');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [sort, setSort] = useState<'newest' | 'popular'>(preferences.defaultSort);
  const [filterVisible, setFilterVisible] = useState(false);

  const results = useMemo(() => {
    const time = timeOptions.find((item) => item.id === timeId) ?? timeOptions[0];
    return recipes
      .filter((recipe) => `${recipe.title} ${recipe.description}`.toLowerCase().includes(query.trim().toLowerCase()))
      .filter((recipe) => categoryId === 'all' || recipe.categoryId === categoryId)
      .filter((recipe) => difficulty === 'All' || recipe.difficulty === difficulty)
      .filter((recipe) => {
        const total = recipe.prepMinutes + recipe.cookMinutes;
        return total >= time.min && total <= time.max;
      })
      .sort((a, b) =>
        sort === 'popular'
          ? b.likesCount - a.likesCount
          : +new Date(b.createdAt) - +new Date(a.createdAt),
      );
  }, [categoryId, difficulty, query, recipes, sort, timeId]);

  const activeLabels = [
    categoryId !== 'all' ? categories.find((item) => item.id === categoryId)?.name : null,
    timeId !== 'all' ? timeOptions.find((item) => item.id === timeId)?.label : null,
    difficulty !== 'All' ? difficulty : null,
    sort === 'popular' ? 'Most Popular' : 'Newest',
  ].filter(Boolean) as string[];

  const reset = () => {
    setQuery('');
    setCategoryId('all');
    setTimeId('all');
    setDifficulty('All');
    setSort(preferences.defaultSort);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: colors.text }]}>Discover Recipes</Text>
        <View style={styles.searchRow}>
          <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="search-outline" size={20} color={colors.muted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search dish, ingredient..."
              placeholderTextColor={colors.muted}
              style={[styles.input, { color: colors.text }]}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={20} color={colors.muted} />
              </Pressable>
            ) : null}
          </View>
          <Pressable
            accessibilityLabel="Filter recipes"
            onPress={() => setFilterVisible(true)}
            style={[styles.filterButton, { backgroundColor: colors.primary }]}>
            <Ionicons name="options-outline" size={22} color={colors.onPrimary} />
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip label="All" active={categoryId === 'all'} onPress={() => setCategoryId('all')} />
          {categories.map((category) => (
            <Chip
              key={category.id}
              label={category.name}
              active={categoryId === category.id}
              onPress={() => setCategoryId(category.id)}
            />
          ))}
        </ScrollView>

        <View style={styles.activeChips}>
          {activeLabels.map((label) => (
            <View key={label} style={[styles.activeChip, { backgroundColor: colors.sageSoft }]}>
              <Text style={{ color: colors.primary, fontFamily: fonts.semibold, fontSize: 11 }}>
                {label}
              </Text>
            </View>
          ))}
        </View>

        <Text style={[styles.resultText, { color: colors.muted }]}>
          Showing {results.length} recipes
        </Text>

        {results.length ? (
          <View style={{ gap: 12 }}>
            {results.map((recipe) => (
              <CompactRecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </View>
        ) : (
          <EmptyState
            icon="search-outline"
            title="No recipes found"
            description="Try a different keyword or filter."
            actionTitle="Reset Filters"
            onAction={reset}
          />
        )}
      </ScrollView>

      <Modal visible={filterVisible} animationType="slide" onRequestClose={() => setFilterVisible(false)}>
        <Screen>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.modalHeader}>
              <Text style={[styles.title, { color: colors.text }]}>Filter Recipes</Text>
              <Pressable onPress={() => setFilterVisible(false)}>
                <Ionicons name="close" size={28} color={colors.text} />
              </Pressable>
            </View>

            <FilterSection title="Category">
              <Chip label="All" active={categoryId === 'all'} onPress={() => setCategoryId('all')} />
              {categories.map((category) => (
                <Chip
                  key={category.id}
                  label={category.name}
                  active={categoryId === category.id}
                  onPress={() => setCategoryId(category.id)}
                />
              ))}
            </FilterSection>

            <FilterSection title="Cooking time">
              {timeOptions.map((option) => (
                <Chip
                  key={option.id}
                  label={option.label}
                  active={timeId === option.id}
                  onPress={() => setTimeId(option.id)}
                />
              ))}
            </FilterSection>

            <FilterSection title="Difficulty">
              {difficulties.map((item) => (
                <Chip
                  key={item}
                  label={item}
                  active={difficulty === item}
                  onPress={() => setDifficulty(item)}
                />
              ))}
            </FilterSection>

            <FilterSection title="Sort by">
              <Chip label="Newest" active={sort === 'newest'} onPress={() => setSort('newest')} />
              <Chip label="Most Popular" active={sort === 'popular'} onPress={() => setSort('popular')} />
            </FilterSection>

            <View style={styles.modalButtons}>
              <View style={{ flex: 1 }}>
                <PrimaryButton title="Reset" variant="secondary" onPress={reset} />
              </View>
              <View style={{ flex: 1.4 }}>
                <PrimaryButton title="Apply Filters" onPress={() => setFilterVisible(false)} />
              </View>
            </View>
          </ScrollView>
        </Screen>
      </Modal>
    </Screen>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useApp();
  return (
    <View style={{ gap: 11 }}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      <View style={styles.chipsWrap}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 18 },
  title: { fontFamily: fonts.display, fontSize: 30 },
  searchRow: { flexDirection: 'row', gap: 10 },
  search: {
    flex: 1,
    minHeight: 54,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 15 },
  filterButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { gap: 8, paddingRight: 8 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  activeChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  activeChip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  resultText: { fontFamily: fonts.medium, fontSize: 13 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontFamily: fonts.display, fontSize: 20 },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 8 },
});
