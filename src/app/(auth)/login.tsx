import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandMark, Field, Header, PrimaryButton, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';
import { isEmail, safeRedirectPath } from '@/lib/utils';

export default function LoginScreen() {
  const { colors, signIn, isSupabaseConfigured } = useApp();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const target = safeRedirectPath(redirect);
  const [email, setEmail] = useState(isSupabaseConfigured ? '' : 'nadia@dapurbersama.id');
  const [password, setPassword] = useState(isSupabaseConfigured ? '' : 'demo123');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next: Record<string, string> = {};
    if (!isEmail(email)) next.email = 'Please enter a valid email address.';
    if (password.length < 6) next.password = 'Password must be at least 6 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    try {
      await signIn(email, password);
      router.replace(target as never);
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : 'Login failed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Header title="Log In" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <Image source={require('../../../assets/welcome-food.jpg')} resizeMode="cover" style={StyleSheet.absoluteFill} />
            <View style={styles.heroOverlay} />
            <View style={styles.heroText}>
              <BrandMark size={42} />
              <Text style={styles.heroTitle}>Welcome Back!</Text>
              <Text style={styles.heroSubtitle}>Sign in to share and save community recipes</Text>
            </View>
          </View>
          {errors.form ? (
            <View style={[styles.banner, { backgroundColor: '#FDECEC' }]}>
              <Text style={{ color: colors.error, fontFamily: fonts.semibold }}>{errors.form}</Text>
            </View>
          ) : null}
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
            placeholder="Enter your password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />
          <Pressable
            onPress={() =>
              Alert.alert(
                'Forgot password',
                isSupabaseConfigured
                  ? 'Use the Supabase password reset flow for your registered email.'
                  : 'Demo mode uses nadia@dapurbersama.id with password demo123.',
              )
            }
            style={{ alignSelf: 'flex-end' }}>
            <Text style={{ color: colors.primary, fontFamily: fonts.bold }}>Forgot password?</Text>
          </Pressable>
          <PrimaryButton title="Log In" loading={loading} onPress={submit} />
          {!isSupabaseConfigured ? (
            <View style={[styles.demo, { backgroundColor: colors.sageSoft }]}>
              <Text style={{ color: colors.primary, fontFamily: fonts.semibold }}>
                Demo account is prefilled. Just tap Log In.
              </Text>
            </View>
          ) : null}
          <View style={styles.footer}>
            <Text style={{ color: colors.muted, fontFamily: fonts.regular }}>Do not have an account?</Text>
            <Pressable onPress={() => router.push({ pathname: '/register', params: { redirect: target } })}>
              <Text style={{ color: colors.primary, fontFamily: fonts.bold }}>Register</Text>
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
  banner: { borderRadius: 14, padding: 14 },
  demo: { borderRadius: 14, padding: 14 },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 8 },
});
