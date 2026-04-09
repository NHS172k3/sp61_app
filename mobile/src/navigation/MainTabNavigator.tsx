import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import type { MainTabParamList } from '../types';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { colors, radii, shadows } from '../theme/tokens';

const Tab = createBottomTabNavigator<MainTabParamList>();

function HomeTabIcon({ focused, color, size }: Readonly<{ focused: boolean; color: string; size: number }>) {
  return <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />;
}

function ProfileTabIcon({ focused, color, size }: Readonly<{ focused: boolean; color: string; size: number }>) {
  return <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />;
}

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#809188',
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 66,
          paddingBottom: 8,
          paddingTop: 6,
          ...shadows.soft,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
        },
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700', fontSize: 20 },
        headerShadowVisible: false,
        headerTitleContainerStyle: { paddingHorizontal: radii.s },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'All Tasks', tabBarIcon: HomeTabIcon }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'My Profile', tabBarIcon: ProfileTabIcon }}
      />
    </Tab.Navigator>
  );
}
