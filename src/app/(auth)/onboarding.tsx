import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark, PrimaryButton } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';

const slides = [
  {
    icon: 'restaurant-outline' as const,
    title: 'Share & Discover Home Recipes',
    description:
      'Browse thousands of community-tested dishes, save your favorites, and inspire fellow home cooks.',
  },
  {
    icon: 'bookmark-outline' as const,
    title: 'Save Recipes You Love',
    description:
      'Bookmark favorite dishes, filter them by category, and find them again in seconds.',
  },
  {
    icon: 'people-outline' as const,
    title: 'Cook Together, Step by Step',
    description:
      'Follow clear ingredients and cooking steps, share your results, and follow your favorite chefs.',
  },
];

export default function OnboardingScreen() {
  const { colors } = useApp();
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const last = index === slides.length - 1;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View style={styles.brand}>
          <BrandMark size={36} />
          <Text style={[styles.brandText, { color: colors.text }]}>Dapur Bersama</Text>
        </View>
        <Pressable onPress={() => router.replace('/(tabs)')}>
          <Text style={{ color: colors.muted, fontFamily: fonts.semibold }}>Skip</Text>
        </Pressable>
      </View>

      <View style={styles.center}>
        <View style={[styles.illustration, { backgroundColor: colors.sageSoft }]}>
          <Ionicons name={slide.icon} size={92} color={colors.primary} />
          <View style={[styles.heart, { backgroundColor: colors.surface }]}>
            <Ionicons name="heart" size={22} color={colors.error} />
          </View>
        </View>
        <Text style={[styles.title, { color: colors.text }]}>{slide.title}</Text>
        <Text style={[styles.description, { color: colors.muted }]}>{slide.description}</Text>
      </View>

      <View style={styles.dots}>
        {slides.map((item, itemIndex) => (
          <View
            key={item.title}
            style={[
              styles.dot,
              {
                backgroundColor: itemIndex === index ? colors.primary : colors.border,
                width: itemIndex === index ? 26 : 9,
              },
            ]}
          />
        ))}
      </View>
      <PrimaryButton
        title={last ? 'Create Account' : 'Next'}
        onPress={() => (last ? router.replace('/register') : setIndex(index + 1))}
      />
      <Pressable onPress={() => router.replace('/login')} style={styles.login}>
        <Text style={{ color: colors.muted, fontFamily: fonts.medium }}>
          Already have an account?{' '}
          <Text style={{ color: colors.primary, fontFamily: fonts.bold }}>Log In</Text>
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 18 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandText: { fontFamily: fonts.bold, fontSize: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 },
  illustration: {
    width: 220, height: 220, borderRadius: 110,
    alignItems: 'center', justifyContent: 'center',
  },
  heart: {
    position: 'absolute', top: 26, right: 34, width: 44, height: 44,
    borderRadius: 22, alignItems: 'center', justifyContent: 'center',
  },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 37, textAlign: 'center', maxWidth: 330 },
  description: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, textAlign: 'center', maxWidth: 330 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 7 },
  dot: { height: 9, borderRadius: 5 },
  login: { alignItems: 'center', paddingVertical: 6 },
});
