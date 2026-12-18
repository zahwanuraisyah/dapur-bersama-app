import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { BrandMark, ConfirmDialog, Field, Header, PrimaryButton, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';
import type { Appearance } from '@/lib/types';

const appearanceOptions: { id: Appearance; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'light', label: 'Light', icon: 'sunny-outline' },
  { id: 'dark', label: 'Dark', icon: 'moon-outline' },
  { id: 'system', label: 'System', icon: 'phone-portrait-outline' },
];

export default function SettingsScreen() {
  const {
    colors, currentUser, preferences, setPreferences, signOut,
    isSupabaseConfigured, changePassword, showToast,
  } = useApp();
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [savingPw, setSavingPw] = useState(false);

  const submitPassword = async () => {
    const validation: Record<string, string> = {};
    if (!current) validation.current = 'Current password is required.';
    if (next.length < 6) validation.next = 'New password must be at least 6 characters.';
    if (next === current && next) validation.next = 'New password must be different.';
    if (confirmation !== next) validation.confirmation = 'Passwords do not match.';
    setPwErrors(validation);
    if (Object.keys(validation).length) return;
    setSavingPw(true);
    try {
      await changePassword(current, next);
      showToast('Password updated successfully');
      setCurrent('');
      setNext('');
      setConfirmation('');
    } catch (error) {
      Alert.alert('Failed to update password', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <Screen>
      <Header title="Settings" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.meta, { color: colors.muted }]}>
          {currentUser?.fullName} • {currentUser?.email} •{' '}
          {isSupabaseConfigured ? 'Connected to Supabase' : 'Local demo mode'}
        </Text>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Appearance</Text>
          <View style={styles.appearanceRow}>
            {appearanceOptions.map((option) => {
              const active = preferences.appearance === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setPreferences({ appearance: option.id })}
                  style={[
                    styles.appearanceOption,
                    {
                      backgroundColor: active ? colors.sageSoft : colors.background,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}>
                  <Ionicons
                    name={option.icon}
                    size={22}
                    color={active ? colors.primary : colors.muted}
                  />
                  <Text
                    style={{
                      color: active ? colors.primary : colors.text,
                      fontFamily: active ? fonts.bold : fonts.medium,
                      fontSize: 13,
                    }}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>🔒 Change Password</Text>
          <Field
            label="Current password"
            placeholder="Current password"
            secureTextEntry
            value={current}
            onChangeText={setCurrent}
            error={pwErrors.current}
          />
          <Field
            label="New password"
            placeholder="New password (min 6 chars)"
            secureTextEntry
            value={next}
            onChangeText={setNext}
            error={pwErrors.next}
          />
          <Field
            label="Confirm new password"
            placeholder="Confirm new password"
            secureTextEntry
            value={confirmation}
            onChangeText={setConfirmation}
            error={pwErrors.confirmation}
          />
          <PrimaryButton title="Update Password" loading={savingPw} onPress={submitPassword} />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>
        <View style={[styles.menuCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <MenuItem icon="person-outline" label="Edit Profile" onPress={() => router.push('/edit-profile')} />
          <MenuItem
            icon="information-circle-outline"
            label="About Dapur Bersama"
            value="Version 1.0.0"
            onPress={() => router.push('/about')}
            last
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>App Preferences</Text>
        <View style={[styles.menuCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <ToggleItem
            icon="notifications-outline"
            label="Notifications"
            description="Save app notification preferences"
            value={preferences.notifications}
            onValueChange={(notifications) => setPreferences({ notifications })}
          />
          <ToggleItem
            icon="heart-outline"
            label="Show Like Count"
            description="Show like numbers on recipe cards"
            value={preferences.showLikeCount}
            onValueChange={(showLikeCount) => setPreferences({ showLikeCount })}
          />
          <ToggleItem
            icon="shield-checkmark-outline"
            label="Confirm Delete"
            description="Ask for confirmation before deleting data"
            value={preferences.confirmDelete}
            onValueChange={(confirmDelete) => setPreferences({ confirmDelete })}
            last
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Default Recipe Order</Text>
        <View style={styles.sortRow}>
          <SortButton
            label="Newest"
            active={preferences.defaultSort === 'newest'}
            onPress={() => setPreferences({ defaultSort: 'newest' })}
          />
          <SortButton
            label="Most Popular"
            active={preferences.defaultSort === 'popular'}
            onPress={() => setPreferences({ defaultSort: 'popular' })}
          />
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.versionRow}>
            <BrandMark size={42} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Dapur Bersama</Text>
              <Text style={[styles.meta, { color: colors.muted }]}>
                Version 1.0.0 • Community Recipe Sharing
              </Text>
            </View>
          </View>
          <Text style={[styles.meta, { color: colors.muted }]}>
            Built for home cooks to share family recipes, cooking tips, and kitchen inspiration.
          </Text>
        </View>

        <Pressable
          onPress={() => setLogoutVisible(true)}
          style={[styles.logout, { borderColor: colors.error, backgroundColor: colors.surface }]}>
          <Ionicons name="log-out-outline" size={19} color={colors.error} />
          <Text style={{ color: colors.error, fontFamily: fonts.bold, fontSize: 15 }}>Log Out</Text>
        </Pressable>
      </ScrollView>
      <ConfirmDialog
        visible={logoutVisible}
        title="Log out of your account?"
        description="You will continue browsing as a guest. Log in again anytime to access your favorites."
        confirmTitle="Log Out"
        destructive={false}
        onCancel={() => setLogoutVisible(false)}
        onConfirm={async () => {
          setLogoutVisible(false);
          await signOut();
          router.replace('/(tabs)');
        }}
      />
    </Screen>
  );
}

function MenuItem({
  icon, label, value, onPress, last,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress: () => void;
  last?: boolean;
}) {
  const { colors } = useApp();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.menuItem, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <View style={[styles.menuIcon, { backgroundColor: colors.sageSoft }]}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <Text style={[styles.menuLabel, { color: colors.text }]}>{label}</Text>
      {value ? <Text style={[styles.meta, { color: colors.muted }]}>{value}</Text> : null}
      <Ionicons name="chevron-forward" size={19} color={colors.muted} />
    </Pressable>
  );
}

function ToggleItem({
  icon, label, description, value, onValueChange, last,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  last?: boolean;
}) {
  const { colors } = useApp();
  return (
    <View style={[styles.menuItem, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <View style={[styles.menuIcon, { backgroundColor: colors.sageSoft }]}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.menuLabel, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.meta, { color: colors.muted }]}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

function SortButton({
  label, active, onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const { colors } = useApp();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.sortButton,
        {
          backgroundColor: active ? colors.primary : colors.surface,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}>
      <Text style={{ color: active ? colors.onPrimary : colors.text, fontFamily: fonts.bold }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 16 },
  meta: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17 },
  card: { borderWidth: 1, borderRadius: 20, padding: 16, gap: 14 },
  cardTitle: { fontFamily: fonts.bold, fontSize: 16 },
  appearanceRow: { flexDirection: 'row', gap: 10 },
  appearanceOption: {
    flex: 1, minHeight: 76, borderWidth: 1, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', gap: 7,
  },
  sectionTitle: { fontFamily: fonts.display, fontSize: 20, marginTop: 6 },
  menuCard: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14 },
  menuItem: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  menuIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontFamily: fonts.semibold, fontSize: 14 },
  sortRow: { flexDirection: 'row', gap: 10 },
  sortButton: {
    flex: 1, minHeight: 50, borderWidth: 1, borderRadius: 999,
    alignItems: 'center', justifyContent: 'center',
  },
  versionRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logout: {
    minHeight: 56, borderWidth: 1, borderRadius: 999,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
});
