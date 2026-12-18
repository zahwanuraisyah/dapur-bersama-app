import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Field, Header, PrimaryButton, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';

export default function ChangePasswordScreen() {
  const { colors, changePassword, showToast } = useApp();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const validation: Record<string, string> = {};
    if (!current) validation.current = 'Current password is required.';
    if (next.length < 6) validation.next = 'New password must be at least 6 characters.';
    if (next === current && next) validation.next = 'New password must be different.';
    if (confirmation !== next) validation.confirmation = 'Passwords do not match.';
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setSaving(true);
    try {
      await changePassword(current, next);
      showToast('Password updated successfully');
      router.back();
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : 'Failed to update password.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Header title="Change Password" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: colors.text }]}>Keep your account secure</Text>
        <Text style={[styles.description, { color: colors.muted }]}>
          Enter your current password, then create a new password with at least 6 characters.
        </Text>
        {errors.form ? (
          <View style={styles.banner}>
            <Text style={{ color: colors.error, fontFamily: fonts.semibold }}>{errors.form}</Text>
          </View>
        ) : null}
        <Field
          label="Current password"
          icon="lock-closed-outline"
          secureTextEntry
          value={current}
          onChangeText={setCurrent}
          error={errors.current}
        />
        <Field
          label="New password"
          icon="key-outline"
          secureTextEntry
          value={next}
          onChangeText={setNext}
          error={errors.next}
        />
        <Field
          label="Confirm new password"
          icon="shield-checkmark-outline"
          secureTextEntry
          value={confirmation}
          onChangeText={setConfirmation}
          error={errors.confirmation}
        />
        <PrimaryButton title="Update Password" loading={saving} onPress={submit} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 16 },
  title: { fontFamily: fonts.display, fontSize: 28 },
  description: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  banner: { backgroundColor: '#FDECEC', borderRadius: 14, padding: 14 },
});
