import { ProfileView } from '@/components/ProfileView';
import { GuestPrompt, Screen } from '@/components/ui';
import { useApp } from '@/lib/store';

export default function ProfileScreen() {
  const { currentUser } = useApp();
  if (!currentUser) {
    return (
      <Screen>
        <GuestPrompt
          icon="person-outline"
          title="Your chef profile"
          description="Log in to manage your profile, shared recipes, and saved favorites."
          redirect="/(tabs)/profile"
        />
      </Screen>
    );
  }
  return <ProfileView profile={currentUser} own />;
}
