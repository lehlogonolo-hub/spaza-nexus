import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useTheme } from '../config/theme';
import { ShoppingCart, Store, Bike, Users, LayoutGrid, PackageCheck, MapPin } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';

// Customer Screens
import HomeScreen from '../screens/main/Customer/HomeScreen';
import ProductDetailScreen from '../screens/main/Customer/ProductDetailScreen';
import CartScreen from '../screens/main/Customer/CartScreen';

// Shop Owner Screens
import DashboardScreen from '../screens/main/ShopOwner/DashboardScreen';
import InventoryScreen from '../screens/main/ShopOwner/InventoryScreen';
import AnalyticsScreen from '../screens/main/ShopOwner/AnalyticsScreen';
import AddProductScreen from '../screens/main/ShopOwner/AddProductScreen';

// Courier Screens
import TasksScreen from '../screens/main/Courier/TasksScreen';
import EarningsScreen from '../screens/main/Courier/EarningsScreen';
import OrderDetailScreen from '../screens/main/Courier/OrderDetailScreen';

// Community Screens
import HubScreen from '../screens/main/Community/HubScreen';
import AddNoticeScreen from '../screens/main/Community/AddNoticeScreen';

// Shared Screens
import OrdersScreen from '../screens/shared/OrdersScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import SettingsScreen from '../screens/shared/SettingsScreen';
import TrackingScreen from '../screens/shared/TrackingScreen';

const Tab = createBottomTabNavigator();
const CustomerStack = createStackNavigator();
const ShopOwnerStack = createStackNavigator();
const CourierStack = createStackNavigator();
const CommunityStack = createStackNavigator();

const CustomerStackNavigator = () => (
  <CustomerStack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyleInterpolator: ({ current, next, layouts }) => ({
        cardStyle: {
          transform: [
            {
              translateX: current.progress.interpolate({
                inputRange: [0, 1],
                outputRange: [layouts.screen.width, 0],
              }),
            },
          ],
        },
        overlayStyle: {
          opacity: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 0.5],
          }),
        },
      }),
    }}
  >
    <CustomerStack.Screen name="Home" component={HomeScreen} />
    <CustomerStack.Screen name="ProductDetail" component={ProductDetailScreen} />
    <CustomerStack.Screen name="Cart" component={CartScreen} />
    <CustomerStack.Screen name="Orders" component={OrdersScreen} />
    <CustomerStack.Screen name="Tracking" component={TrackingScreen} />
  </CustomerStack.Navigator>
);

const ShopOwnerStackNavigator = () => (
  <ShopOwnerStack.Navigator screenOptions={{ headerShown: false }}>
    <ShopOwnerStack.Screen name="Dashboard" component={DashboardScreen} />
    <ShopOwnerStack.Screen name="Inventory" component={InventoryScreen} />
    <ShopOwnerStack.Screen name="Analytics" component={AnalyticsScreen} />
    <ShopOwnerStack.Screen name="AddProduct" component={AddProductScreen} />
    <ShopOwnerStack.Screen name="Orders" component={OrdersScreen} />
  </ShopOwnerStack.Navigator>
);

const CourierStackNavigator = () => (
  <CourierStack.Navigator screenOptions={{ headerShown: false }}>
    <CourierStack.Screen name="Tasks" component={TasksScreen} />
    <CourierStack.Screen name="OrderDetail" component={OrderDetailScreen} />
    <CourierStack.Screen name="Earnings" component={EarningsScreen} />
    <CourierStack.Screen name="Orders" component={OrdersScreen} />
  </CourierStack.Navigator>
);

const CommunityStackNavigator = () => (
  <CommunityStack.Navigator screenOptions={{ headerShown: false }}>
    <CommunityStack.Screen name="Hub" component={HubScreen} />
    <CommunityStack.Screen name="AddNotice" component={AddNoticeScreen} />
    <CommunityStack.Screen name="Orders" component={OrdersScreen} />
  </CommunityStack.Navigator>
);

const MainTabNavigator = () => {
  const { user } = useAuth();
  const theme = useTheme();

  const getRoleSpecificTab = () => {
    switch (user?.role) {
      case 'shop_owner':
        return (
          <Tab.Screen
            name="Shop"
            component={ShopOwnerStackNavigator}
            options={{
              tabBarIcon: ({ focused, color, size }) => (
                <Store size={size} color={color} strokeWidth={focused ? 2.5 : 2} />
              ),
            }}
          />
        );
      case 'courier':
        return (
          <Tab.Screen
            name="Tasks"
            component={CourierStackNavigator}
            options={{
              tabBarIcon: ({ focused, color, size }) => (
                <Bike size={size} color={color} strokeWidth={focused ? 2.5 : 2} />
              ),
            }}
          />
        );
      default:
        return (
          <Tab.Screen
            name="Market"
            component={CustomerStackNavigator}
            options={{
              tabBarIcon: ({ focused, color, size }) => (
                <ShoppingCart size={size} color={color} strokeWidth={focused ? 2.5 : 2} />
              ),
            }}
          />
        );
    }
  };

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F3F4F6',
          height: 70,
          paddingBottom: 10,
          paddingTop: 10,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          position: 'absolute',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -5 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
          elevation: 5,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '900',
          textTransform: 'uppercase',
          letterSpacing: 0.5,
        },
      }}
    >
      {getRoleSpecificTab()}
      
      <Tab.Screen
        name="Activity"
        component={OrdersScreen}
        options={{
          tabBarIcon: ({ focused, color, size }) => (
            <LayoutGrid size={size} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />
      
      <Tab.Screen
        name="Hub"
        component={CommunityStackNavigator}
        options={{
          tabBarIcon: ({ focused, color, size }) => (
            <Users size={size} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />
      
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused, color, size }) => (
            <PackageCheck size={size} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;