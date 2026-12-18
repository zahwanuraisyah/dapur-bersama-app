import { Redirect } from 'expo-router';

/**
 * Guest-first entry: the app opens straight to Home. Guests can browse
 * recipes right away; login is only prompted for account actions.
 * The splash design lives on the /welcome route.
 */
export default function IndexScreen() {
  return <Redirect href="/(tabs)" />;
}
