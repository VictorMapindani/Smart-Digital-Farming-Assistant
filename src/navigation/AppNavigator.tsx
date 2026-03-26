import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Farmer Screens
import FarmerHomeScreen from '../screens/farmer/FarmerHomeScreen';
import FieldsScreen from '../screens/farmer/FieldsScreen';
import AddFieldScreen from '../screens/farmer/AddFieldScreen';
import DiseaseDetectionScreen from '../screens/farmer/DiseaseDetectionScreen';
import ScanHistoryScreen from '../screens/farmer/ScanHistoryScreen';
import FarmerDashboardScreen from '../screens/farmer/FarmerDashboardScreen';
import NearbyDealersScreen from '../screens/farmer/NearbyDealersScreen';
import AdvisoriesScreen from '../screens/farmer/AdvisoriesScreen';
import FarmerRequestScreen from '../screens/farmer/FarmerRequestScreen';
import FarmerOffersScreen from '../screens/farmer/FarmerOffersScreen';

// Dealer Screens
import DealerHomeScreen from '../screens/dealer/DealerHomeScreen';
import WarehousesScreen from '../screens/dealer/WarehousesScreen';
import AddWarehouseScreen from '../screens/dealer/AddWarehouseScreen';
import ProductsScreen from '../screens/dealer/ProductsScreen';
import AddProductScreen from '../screens/dealer/AddProductScreen';
import DealerDashboardScreen from '../screens/dealer/DealerDashboardScreen';
import DealerOnboardingScreen from '../screens/dealer/DealerOnboardingScreen';
import DealerRequestsScreen from '../screens/dealer/DealerRequestsScreen';
import DealerOfferScreen from '../screens/dealer/DealerOfferScreen';

// Common Screens
import ProfileScreen from '../screens/common/ProfileScreen';
import RatingScreen from '../screens/common/RatingScreen';
import NotificationsScreen from '../screens/common/NotificationsScreen';

import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/notificationService';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const FarmerTabs = () => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user?.id) {
      setUnreadCount(0);
      return;
    }

    const unsubscribe = notificationService.watchUnreadCount(
      user.id,
      count => setUnreadCount(count),
      () => setUnreadCount(0),
    );

    return unsubscribe;
  }, [user?.id]);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'Fields') {
            iconName = 'agriculture';
          } else if (route.name === 'Detect') {
            iconName = 'camera-alt';
          } else if (route.name === 'Dealers') {
            iconName = 'store';
          } else if (route.name === 'Notifications') {
            iconName = 'notifications';
          } else if (route.name === 'Profile') {
            iconName = 'person';
          } else {
            iconName = 'help';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#4CAF50',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}>
      <Tab.Screen name="Home" component={FarmerHomeScreen} />
      <Tab.Screen name="Fields" component={FieldsScreen} />
      <Tab.Screen name="Detect" component={DiseaseDetectionScreen} />
      <Tab.Screen name="Dealers" component={NearbyDealersScreen} />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          tabBarBadge: unreadCount > 0 ? (unreadCount > 99 ? '99+' : unreadCount) : undefined,
        }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const DealerTabs = () => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user?.id) {
      setUnreadCount(0);
      return;
    }

    const unsubscribe = notificationService.watchUnreadCount(
      user.id,
      count => setUnreadCount(count),
      () => setUnreadCount(0),
    );

    return unsubscribe;
  }, [user?.id]);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'Warehouses') {
            iconName = 'warehouse';
          } else if (route.name === 'Products') {
            iconName = 'inventory';
          } else if (route.name === 'Requests') {
            iconName = 'campaign';
          } else if (route.name === 'Notifications') {
            iconName = 'notifications';
          } else if (route.name === 'Profile') {
            iconName = 'person';
          } else {
            iconName = 'help';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#4CAF50',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}>
      <Tab.Screen name="Home" component={DealerHomeScreen} />
      <Tab.Screen name="Warehouses" component={WarehousesScreen} />
      <Tab.Screen name="Products" component={ProductsScreen} />
      <Tab.Screen name="Requests" component={DealerRequestsScreen} />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          tabBarBadge: unreadCount > 0 ? (unreadCount > 99 ? '99+' : unreadCount) : undefined,
        }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return null; // You can add a loading screen here
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : user.userType === 'farmer' ? (
          <>
            <Stack.Screen name="FarmerTabs" component={FarmerTabs} />
            <Stack.Screen
              name="AddField"
              component={AddFieldScreen}
              options={{ headerShown: true, title: 'Add Field' }}
            />
            <Stack.Screen
              name="ScanHistory"
              component={ScanHistoryScreen}
              options={{ headerShown: true, title: 'Scan History' }}
            />
            <Stack.Screen
              name="Dashboard"
              component={FarmerDashboardScreen}
              options={{ headerShown: true, title: 'Dashboard' }}
            />
            <Stack.Screen
              name="Advisories"
              component={AdvisoriesScreen}
              options={{ headerShown: true, title: 'Crop Advisories' }}
            />
            <Stack.Screen
              name="Rating"
              component={RatingScreen}
              options={{ headerShown: true, title: 'Rate Dealer' }}
            />
            <Stack.Screen
              name="FarmerRequest"
              component={FarmerRequestScreen}
              options={{ headerShown: true, title: 'Request Offers' }}
            />
            <Stack.Screen
              name="FarmerOffers"
              component={FarmerOffersScreen}
              options={{ headerShown: true, title: 'Live Offers' }}
            />
          </>
        ) : !user.profileCompleted ? (
          <>
            <Stack.Screen
              name="DealerOnboarding"
              component={DealerOnboardingScreen}
              options={{ headerShown: true, title: 'Dealer Setup' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="DealerTabs" component={DealerTabs} />
            <Stack.Screen
              name="AddWarehouse"
              component={AddWarehouseScreen}
              options={{ headerShown: true, title: 'Add Warehouse' }}
            />
            <Stack.Screen
              name="AddProduct"
              component={AddProductScreen}
              options={{ headerShown: true, title: 'Add Product' }}
            />
            <Stack.Screen
              name="Dashboard"
              component={DealerDashboardScreen}
              options={{ headerShown: true, title: 'Dashboard' }}
            />
            <Stack.Screen
              name="Rating"
              component={RatingScreen}
              options={{ headerShown: true, title: 'Rate Farmer' }}
            />
            <Stack.Screen
              name="DealerOffer"
              component={DealerOfferScreen}
              options={{ headerShown: true, title: 'Submit Offer' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;

