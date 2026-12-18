import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandMark, Header, RecipeImage, Screen } from '@/components/ui';
import { seedImages } from '@/data/seedImages';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';

export default function AboutScreen() {
  const { colors } = useApp();
  return (
    <Screen>
      <Header title="About Dapur Bersama" />
      <ScrollView contentContainerStyle={styles.content}>
        <RecipeImage uri={seedImages.hero} style={styles.hero} />
        <BrandMark size={64} />
        <Text style={[styles.logo, { color: colors.text }]}>Dapur <Text style={{ color: colors.primary }}>Bersama</Text></Text>
        <Text style={[styles.description, { color: colors.muted }]}>
          Dapur Bersama is a community app to discover, share, and save beloved
          homemade recipes from kitchens everywhere.
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Info label="App Version" value="1.0.0" />
          <Info label="Project" value="Mobile Programming Final Project" />
          <Info label="Technology" value="React Native and Supabase" last />
        </View>
      </ScrollView>
    </Screen>
  );
}

function Info({ label, value, last }: { label: string; value: string; last?: boolean }) {
  const { colors } = useApp();
  return (
    <View
      style={[
        styles.info,
        !last && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}>
      <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
      <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 16, alignItems: 'center' },
  hero: { width: '100%', height: 220, borderRadius: 24 },
  logo: { fontFamily: fonts.displayBold, fontSize: 38 },
  description: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    maxWidth: 340,
  },
  card: { width: '100%', borderWidth: 1, borderRadius: 20, paddingHorizontal: 16 },
  info: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  label: { fontFamily: fonts.medium, fontSize: 13 },
  value: { flex: 1, textAlign: 'right', fontFamily: fonts.bold, fontSize: 13 },
});
