import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';

export default function PublishSuccessScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useApp();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.center}>
        <View style={[styles.check, { backgroundColor: colors.success }]}>
          <Ionicons name="checkmark" size={56} color="#FFFFFF" />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Recipe Published!</Text>
        <Text style={[styles.description, { color: colors.muted }]}>
          Your recipe is now live in the Dapur Bersama community kitchen.
        </Text>
      </View>
      <View style={styles.actions}>
        {id ? (
          <PrimaryButton title="View Recipe" onPress={() => router.replace(`/recipe/${id}`)} />
        ) : null}
        <PrimaryButton
          title="Back to Home"
          variant="secondary"
          onPress={() => router.replace('/(tabs)')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  check: {
    width: 112, height: 112, borderRadius: 56,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  title: { fontFamily: fonts.display, fontSize: 32, textAlign: 'center' },
  description: {
    fontFamily: fonts.regular, fontSize: 15, lineHeight: 23,
    textAlign: 'center', maxWidth: 320,
  },
  actions: { gap: 12 },
});
