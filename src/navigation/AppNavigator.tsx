import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { Text } from 'react-native';
import { CompanionScreen } from '../screens/CompanionScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { InteractionScreen } from '../screens/InteractionScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { Colors } from '../theme/tokens';

const Tab = createBottomTabNavigator();

const KageTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.bgDeep,
    card: Colors.bgCard,
    border: Colors.borderSubtle,
    primary: Colors.redPrimary,
    text: Colors.textPrimary,
  },
};

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer theme={KageTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Colors.redPrimary,
          tabBarInactiveTintColor: Colors.textMuted,
          tabBarStyle: {
            backgroundColor: Colors.bgCard,
            borderTopColor: Colors.borderSubtle,
          },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 16 }}>⌂</Text> }}
        />
        <Tab.Screen
          name="Companion"
          component={CompanionScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 16 }}>✦</Text> }}
        />
        <Tab.Screen
          name="Interact"
          component={InteractionScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 16 }}>◈</Text> }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 16 }}>⚙</Text> }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
