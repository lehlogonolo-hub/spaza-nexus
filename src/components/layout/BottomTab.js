import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { useTheme } from '../../config/theme';
import { useAuth } from '../../hooks/useAuth';
import {
  Home,
  ShoppingBag,
  Package,
  Bike,
  Users,
  User,
  Store,
  BarChart3,
  Bell,
  MapPin,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

const BottomTab = ({ state, descriptors, navigation }) => {
  const theme = useTheme();
  const { user } = useAuth();
  const tabWidth = width / state.routes.length;
  const translateX = useRef(new Animated.Value(0)).current;

  // Get tab configuration based on user role
  const getTabConfig = () => {
    const baseTabs = [
      {
        key: 'home',
        label: 'Home',
        icon: Home,
        route: 'Home',
        color: theme.colors.primary,
      },
      {
        key: 'orders',
        label: 'Orders',
        icon: Package,
        route: 'Orders',
        color: theme.colors.secondary,
      },
      {
        key: 'hub',
        label: 'Hub',
        icon: Users,
        route: 'Hub',
        color: theme.colors.success,
      },
      {
        key: 'profile',
        label: 'Profile',
        icon: User,
        route: 'Profile',
        color: theme.colors.warning,
      },
    ];

    switch (user?.role) {
      case 'shop_owner':
        return [
          {
            key: 'dashboard',
            label: 'Dashboard',
            icon: Store,
            route: 'Dashboard',
            color: theme.colors.primary,
          },
          {
            key: 'inventory',
            label: 'Inventory',
            icon: ShoppingBag,
            route: 'Inventory',
            color: theme.colors.secondary,
          },
          {
            key: 'analytics',
            label: 'Analytics',
            icon: BarChart3,
            route: 'Analytics',
            color: theme.colors.success,
          },
          {
            key: 'profile',
            label: 'Profile',
            icon: User,
            route: 'Profile',
            color: theme.colors.warning,
          },
        ];
      case 'courier':
        return [
          {
            key: 'tasks',
            label: 'Tasks',
            icon: Bike,
            route: 'Tasks',
            color: theme.colors.primary,
          },
          {
            key: 'map',
            label: 'Map',
            icon: MapPin,
            route: 'Map',
            color: theme.colors.secondary,
          },
          {
            key: 'earnings',
            label: 'Earnings',
            icon: BarChart3,
            route: 'Earnings',
            color: theme.colors.success,
          },
          {
            key: 'profile',
            label: 'Profile',
            icon: User,
            route: 'Profile',
            color: theme.colors.warning,
          },
        ];
      default:
        return baseTabs;
    }
  };

  const tabConfig = getTabConfig();

  // Animate indicator on tab change
  useEffect(() => {
    Animated.spring(translateX, {
      toValue: state.index * tabWidth,
      useNativeDriver: true,
      tension: 150,
      friction: 20,
    }).start();
  }, [state.index, tabWidth, translateX]);

  const handleTabPress = (route, index) => {
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (!event.defaultPrevented) {
      navigation.navigate(route.name);
    }
  };

  const renderTab = (route, index) => {
    const { options } = descriptors[route.key];
    const isFocused = state.index === index;
    const tab = tabConfig[index];

    const Icon = tab.icon;
    const iconSize = isFocused ? 24 : 22;
    const iconColor = isFocused ? tab.color : theme.colors.textSecondary;

    return (
      <TouchableOpacity
        key={route.key}
        style={styles.tabButton}
        onPress={() => handleTabPress(route, index)}
        activeOpacity={0.7}
      >
        <View style={styles.tabContent}>
          <Icon size={iconSize} color={iconColor} strokeWidth={isFocused ? 2.5 : 2} />
          <Text
            style={[
              styles.tabLabel,
              {
                color: isFocused ? tab.color : theme.colors.textSecondary,
                fontWeight: isFocused ? '700' : '500',
              },
            ]}
            numberOfLines={1}
          >
            {tab.label}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Animated indicator */}
      <Animated.View
        style={[
          styles.indicator,
          {
            backgroundColor: theme.colors.primary + '20', // 20% opacity
            transform: [{ translateX }],
            width: tabWidth,
          },
        ]}
      />
      
      {/* Tabs */}
      <View style={styles.tabs}>
        {state.routes.map((route, index) => renderTab(route, index))}
      </View>
      
      {/* Center button for special actions */}
      {user?.role === 'customer' && (
        <TouchableOpacity
          style={[styles.centerButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => navigation.navigate('Cart')}
          activeOpacity={0.8}
        >
          <ShoppingBag size={24} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const NotificationBadge = ({ count }) => {
  const theme = useTheme();
  
  if (!count || count <= 0) return null;
  
  return (
    <View style={[styles.notificationBadge, { backgroundColor: theme.colors.danger }]}>
      <Text style={styles.notificationCount}>
        {count > 9 ? '9+' : count}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
    paddingBottom: 20,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 3,
    borderRadius: 1.5,
  },
  tabs: {
    flex: 1,
    flexDirection: 'row',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 12,
  },
  tabContent: {
    alignItems: 'center',
    gap: 4,
  },
  tabLabel: {
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  centerButton: {
    position: 'absolute',
    top: -20,
    left: width / 2 - 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    zIndex: 1,
  },
  notificationCount: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});

BottomTab.NotificationBadge = NotificationBadge;

export default BottomTab;