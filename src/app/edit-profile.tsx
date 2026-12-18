import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar, Field, Header, PrimaryButton, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';

export default function EditProfileScreen() {
  const { colors, currentUser, updateProfile, showToast } = useApp();
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [username, setUsername] = useState(currentUser?.username ?? '');
  const [city, setCity] = useState(currentUser?.city ?? '');
  const [bio, setBio] = useState(currentUser?.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const pick = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow gallery access to choose a profile photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled) setAvatarUrl(result.assets[0].uri);
  };

  const submit = async () => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 3) next.fullName = 'Name must be at least 3 characters.';
    if (bio.length > 180) next.bio = 'Bio must be at most 180 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await updateProfile({ fullName: fullName.trim(), username: username.trim().replace(/^@/, ''), city: city.trim(), bio: bio.trim(), avatarUrl });
      showToast('Profile updated successfully');
      router.back();
    } catch (error) {
      Alert.alert('Failed to save', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Header title="Edit Profile" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.avatarWrap}>
          <Avatar uri={avatarUrl} name={fullName || 'D'} size={112} />
          <Pressable onPress={pick} style={[styles.camera, { backgroundColor: colors.primary }]}>
            <Ionicons name="camera-outline" size={20} color={colors.onPrimary} />
          </Pressable>
        </View>
        <Pressable onPress={pick} style={{ alignSelf: 'center' }}>
          <Text style={{ color: colors.primary, fontFamily: fonts.bold }}>Change Profile Photo</Text>
        </Pressable>
        <Field
          label="Full Name"
          icon="person-outline"
          value={fullName}
          onChangeText={setFullName}
          error={errors.fullName}
        />
        <Field
          label="Username"
          icon="at-outline"
          placeholder="nadiacooks"
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />
        <Field
          label="City"
          icon="location-outline"
          placeholder="Jakarta"
          value={city}
          onChangeText={setCity}
        />
        <Field
          label="Email"
          icon="mail-outline"
          value={currentUser?.email ?? ''}
          editable={false}
        />
        <Field
          label="Bio"
          placeholder="Tell us a little about yourself..."
          value={bio}
          onChangeText={setBio}
          error={errors.bio}
          multiline
          textAlignVertical="top"
          style={{ minHeight: 96 }}
        />
        <Text style={[styles.counter, { color: colors.muted }]}>{bio.length}/180 characters</Text>
        <PrimaryButton title="Save Profile" loading={saving} onPress={submit} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 16 },
  avatarWrap: { alignSelf: 'center', marginTop: 8 },
  camera: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counter: { alignSelf: 'flex-end', fontFamily: fonts.medium, fontSize: 11, marginTop: -8 },
});
