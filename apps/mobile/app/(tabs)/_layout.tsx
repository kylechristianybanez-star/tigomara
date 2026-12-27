import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { brandColors } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';

export default function TabsLayout() {
  const { t } = useMobile();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: brandColors.obsidianSoft },
        headerTintColor: brandColors.goldHighlight,
        headerTitleStyle: { fontWeight: '700', color: brandColors.ivory },
        tabBarStyle: {
          backgroundColor: brandColors.obsidianSoft,
          borderTopColor: brandColors.obsidianBorder,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: brandColors.goldHighlight,
        tabBarInactiveTintColor: '#8F96A6',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav_home'),
          headerShown: false,
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size - 2} color={typeof color === 'string' ? color : '#8F96A6'} />,
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: t('nav_transactions'),
          tabBarIcon: ({ color, size }) => <Ionicons name="receipt" size={size - 2} color={typeof color === 'string' ? color : '#8F96A6'} />,
        }}
      />
      <Tabs.Screen
        name="calculator"
        options={{
          title: t('nav_calculator'),
          tabBarIcon: ({ color, size }) => <Ionicons name="calculator" size={size - 2} color={typeof color === 'string' ? color : '#8F96A6'} />,
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: t('nav_calendar'),
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar" size={size - 2} color={typeof color === 'string' ? color : '#8F96A6'} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: t('nav_more'),
          tabBarIcon: ({ color, size }) => <Ionicons name="grid" size={size - 2} color={typeof color === 'string' ? color : '#8F96A6'} />,
        }}
      />
    </Tabs>
  );
}
