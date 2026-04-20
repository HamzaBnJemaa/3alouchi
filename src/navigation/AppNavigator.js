import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, LH } from '../utils/theme';

import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import SplashScreen from '../screens/SplashScreen';
import AuthLandingScreen from '../screens/AuthLandingScreen';
import HomeScreen from '../screens/HomeScreen';
import PostDetailScreen from '../screens/PostDetailScreen';
import CreatePostScreen from '../screens/CreatePostScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SavedScreen from '../screens/SavedScreen';

import HomeIcon from '../components/HomeIcon';
import SaveIcon from '../components/SaveIcon';
import ProfileIcon from '../components/ProfileIcon';
import AdminIcon from '../components/AdminIcon';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function CustomTabBar({ state, descriptors, navigation }) {
  const { user } = useAuth();
  const isSeller = user?.role === 'seller' || user?.role === 'admin';

  const renderIcon = (routeName, isFocused) => {
    const color = isFocused ? COLORS.primary : COLORS.textLight;
    switch (routeName) {
      case 'Home':
        return <HomeIcon size={22} color={color} />;
      case 'Saved':
        return <SaveIcon size={22} color={color} />;
      case 'Profile':
        return user?.role === 'admin'
          ? <AdminIcon size={22} color={color} />
          : <ProfileIcon size={22} color={color} />;
      default:
        return <HomeIcon size={22} color={color} />;
    }
  };

  return (
    <View style={styles.tabBar}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        if (route.name === 'CreatePost') {
          return (
            <TouchableOpacity
              key={route.key}
              style={styles.fabBtn}
              onPress={() => navigation.navigate('CreatePost')}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={28} color={COLORS.white} />
            </TouchableOpacity>
          );
        }

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
        };

        return (
          <TouchableOpacity key={route.key} style={styles.tabItem} onPress={onPress} activeOpacity={0.7}>
            {renderIcon(route.name, isFocused)}
            <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>{route.name}</Text>
            {isFocused && <View style={styles.tabDot} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function MainTabs() {
  const { user } = useAuth();
  const isSeller = user?.role === 'seller' || user?.role === 'admin';

  return (
    <Tab.Navigator tabBar={props => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      {isSeller && <Tab.Screen name="CreatePost" component={CreatePostScreen} />}
      <Tab.Screen name="Saved" component={SavedScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function MainStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={MainTabs} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} options={{ presentation: 'card' }} />
      <Stack.Screen name="CreatePost" component={CreatePostScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="AuthLanding" component={AuthLandingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user } = useAuth();
  return (
    <NavigationContainer>
      {user ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    paddingBottom: 24, paddingTop: 12, paddingHorizontal: 16,
    borderTopWidth: 1, borderTopColor: COLORS.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: -3 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 10,
    alignItems: 'center',
  },
  tabItem: { flex: 1, alignItems: 'center', position: 'relative', paddingVertical: 4 },
  tabLabel: { fontSize: FONTS.xs, color: COLORS.textLight, marginTop: 4, fontWeight: '500', lineHeight: LH.xs },
  tabLabelActive: { color: COLORS.primary, fontWeight: '700', lineHeight: LH.xs },
  tabDot: {
    position: 'absolute', bottom: -4, width: 4, height: 4,
    borderRadius: 2, backgroundColor: COLORS.primary,
  },
  fabBtn: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center', marginTop: -20,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 10,
  },
});
