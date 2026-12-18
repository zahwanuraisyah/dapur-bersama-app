import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useApp } from '@/lib/store';
import { fonts } from '@/lib/theme';

function TabIcon({
  name,
  focused,
  label,
}: {
  name: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  label: string;
}) {
  const { colors } = useApp();
  return (
    <View style={styles.tabItem}>
      <Ionicons name={name} size={23} color={focused ? colors.primary : colors.muted} />
      <Text
        style={{
          color: focused ? colors.primary : colors.muted,
          fontFamily: focused ? fonts.bold : fonts.medium,
          fontSize: 10,
        }}>
        {label}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  const { colors } = useApp();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          height: 76,
          paddingTop: 8,
          paddingBottom: 10,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name={focused ? 'home' : 'home-outline'} focused={focused} label="Home" />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="search-outline" focused={focused} label="Search" />
          ),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          tabBarButton: ({ ref: _ref, ...props }) => (
            <Pressable
              {...props}
              style={styles.createWrap}
              accessibilityLabel="Create recipe">
              <View style={[styles.createButton, { backgroundColor: colors.primary }]}>
                <Ionicons name="add" size={30} color={colors.onPrimary} />
              </View>
              <Text style={{ color: colors.primary, fontFamily: fonts.bold, fontSize: 10 }}>Create</Text>
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? 'heart' : 'heart-outline'}
              focused={focused}
              label="Favorites"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? 'person' : 'person-outline'}
              focused={focused}
              label="Profile"
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabItem: { alignItems: 'center', justifyContent: 'center', gap: 3, width: 58 },
  createWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  createButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginTop: -24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F97316',
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
});
