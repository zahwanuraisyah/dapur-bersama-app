import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandMark, Field, Header, PrimaryButton, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';
import { isEmail, safeRedirectPath } from '@/lib/utils';

export default function RegisterScreen() {
  const { colors, signUp } = useApp();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const target = safeRedirectPath(redirect);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 3) next.fullName = 'Name must be at least 3 characters.';
    if (!isEmail(email)) next.email = 'Please enter a valid email address.';
    if (password.length < 6) next.password = 'Password must be at least 6 characters.';
    if (confirmation !== password) next.confirmation = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    try {
      await signUp(fullName, email, password);
      router.replace(target as never);
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : 'Failed to create account.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Header title="Register" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <Image source={require('../../../assets/welcome-food.jpg')} resizeMode="cover" style={StyleSheet.absoluteFill} />
            <View style={styles.heroOverlay} />
            <View style={styles.heroText}>
              <BrandMark size={42} />
              <Text style={styles.heroTitle}>Join Dapur Bersama</Text>
              <Text style={styles.heroSubtitle}>Create your free home chef profile</Text>
            </View>
          </View>
          {errors.form ? (
            <View style={styles.banner}>
              <Text style={{ color: colors.error, fontFamily: fonts.semibold }}>{errors.form}</Text>
            </View>
          ) : null}
          <Field
            label="Full Name"
            icon="person-outline"
            placeholder="e.g. Nadia Putri"
            value={fullName}
            onChangeText={setFullName}
            error={errors.fullName}
          />
          <Field
            label="Email Address"
            icon="mail-outline"
            placeholder="nadia@dapurbersama.id"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
          />
          <Field
            label="Password"
            icon="lock-closed-outline"
            placeholder="At least 6 characters"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />
          <Field
            label="Confirm Password"
            icon="shield-checkmark-outline"
            placeholder="Re-enter your password"
            secureTextEntry
            value={confirmation}
            onChangeText={setConfirmation}
            error={errors.confirmation}
          />
          <PrimaryButton title="Create Account" loading={loading} onPress={submit} />
          <View style={styles.footer}>
            <Text style={{ color: colors.muted, fontFamily: fonts.regular }}>Already have an account?</Text>
            <Pressable onPress={() => router.push({ pathname: '/login', params: { redirect: target } })}>
              <Text style={{ color: colors.primary, fontFamily: fonts.bold }}>Log In</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 16 },
  hero: { height: 190, borderRadius: 24, overflow: 'hidden', justifyContent: 'flex-end' },
  heroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,12,6,0.45)' },
  heroText: { padding: 18, gap: 6 },
  heroTitle: { color: '#FFFFFF', fontFamily: fonts.display, fontSize: 30 },
  heroSubtitle: { color: '#FFF1E4', fontFamily: fonts.regular, fontSize: 13 },
  banner: { borderRadius: 14, padding: 14, backgroundColor: '#FDECEC' },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 8 },
});
