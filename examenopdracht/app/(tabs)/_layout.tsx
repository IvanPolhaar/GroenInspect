import { Redirect, Tabs, useNavigation } from 'expo-router';
import React from 'react';

import { useAuth } from '@/components/auth/auth-context';
import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const navigation = useNavigation();
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="meldingen"
        options={{
          title: 'Overzicht Meldingen',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="tray.full.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="report"
        options={{
          title: 'Melding Maken',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="square.and.pencil" color={color} />,
          // Use the Drawer header; hide Tabs header
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="67"
        options={{
          title: '67',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="star.fill" color={color} />, // Example icon
        }}
      />
    </Tabs>
  );
}
