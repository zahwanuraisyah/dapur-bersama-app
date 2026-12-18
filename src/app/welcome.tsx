import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/ui';
import { fonts } from '@/lib/theme';

const welcomeImage = require('../../assets/welcome-food.jpg');

export default function SplashScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#171210' }}>
      <Image source={welcomeImage} resizeMode="cover" style={StyleSheet.absoluteFill} />
      <View style={styles.overlay} />
      <SafeAreaView style={styles.content}>
        <View style={styles.center}>
          <BrandMark size={76} />
          <Text style={styles.logo}>
            Dapur <Text style={styles.logoAccent}>Bersama</Text>
          </Text>
          <Text style={styles.tagline}>
            Cook, share, and discover beloved homemade recipes from kitchens everywhere.
          </Text>
        </View>
        <View style={styles.bottom}>
          <Pressable onPress={() => router.push('/onboarding')} style={styles.primary}>
            <Text style={styles.primaryText}>Get Started</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/login')} style={styles.secondary}>
            <Text style={styles.secondaryText}>
              Already have an account? <Text style={styles.link}>Log In</Text>
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,12,6,0.45)' },
  content: { flex: 1, padding: 24, justifyContent: 'space-between' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingBottom: 60 },
  logo: { color: '#FFFFFF', fontFamily: fonts.displayBold, fontSize: 38, textAlign: 'center' },
  logoAccent: { color: '#F97316' },
  tagline: {
    color: '#FFF1E4', fontFamily: fonts.regular, fontSize: 15, lineHeight: 23,
    textAlign: 'center', maxWidth: 320,
  },
  bottom: { gap: 14 },
  primary: {
    minHeight: 58, borderRadius: 999, backgroundColor: '#F97316',
    alignItems: 'center', justifyContent: 'center',
  },
  primaryText: { color: '#FFFFFF', fontFamily: fonts.bold, fontSize: 16 },
  secondary: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: '#FFFFFF', fontFamily: fonts.medium, fontSize: 14 },
  link: { color: '#FB923C', fontFamily: fonts.bold },
});
