import { useLocalSearchParams } from 'expo-router';

import { ProfileView } from '@/components/ProfileView';
import { EmptyState, Header, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profileById, currentUser } = useApp();
  const profile = profileById(id);
  if (!profile) {
    return (
      <Screen>
        <Header title="Profile" />
        <EmptyState
          icon="person-outline"
          title="Chef not found"
          description="The profile you are looking for is not available."
        />
      </Screen>
    );
  }
  return <ProfileView profile={profile} own={profile.id === currentUser?.id} />;
}
