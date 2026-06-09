import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { SettingsProvider, useSettings } from '../src/context/SettingsContext';

function InnerTabs() {
  const { dark } = useSettings();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#2196F3',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: dark ? '#0b1220' : '#fff',
          borderTopColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Asosiy', tabBarIcon: ({ color }) => <Ionicons name="home" color={color} size={20} />, }} />
      <Tabs.Screen name="signs" options={{ title: "Yo'l belgilari", tabBarIcon: ({ color }) => <Ionicons name="car" color={color} size={20} />, }} />
      <Tabs.Screen name="webview" options={{ title: 'Websayt', tabBarIcon: ({ color }) => <Ionicons name="globe-outline" color={color} size={20} />, }} />
      <Tabs.Screen name="settings" options={{ title: 'Sozlamalar', tabBarIcon: ({ color }) => <Ionicons name="settings" color={color} size={20} />, }} />
      <Tabs.Screen name="exam" options={{ href: null }} />
      <Tabs.Screen name="variants" options={{ href: null }} />
    </Tabs>
  );
}

export default function Layout() {
  return (
    <SettingsProvider>
      <InnerTabs />
    </SettingsProvider>
  );
}
