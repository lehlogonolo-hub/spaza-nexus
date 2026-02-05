import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../config/theme';
import { ArrowLeft, Bell, Search, MoreVertical, Menu } from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';

const Header = ({
  title,
  showBack = false,
  showMenu = false,
  showSearch = false,
  showNotifications = false,
  showMore = false,
  onBackPress,
  onMenuPress,
  onSearchPress,
  onNotificationsPress,
  onMorePress,
  rightContent,
  style,
  titleStyle,
  transparent = false,
  elevated = false,
}) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  const handleMenuPress = () => {
    if (onMenuPress) {
      onMenuPress();
    }
  };

  const handleSearchPress = () => {
    if (onSearchPress) {
      onSearchPress();
    }
  };

  const handleNotificationsPress = () => {
    if (onNotificationsPress) {
      onNotificationsPress();
    } else {
      navigation.navigate('Notifications');
    }
  };

  const handleMorePress = () => {
    if (onMorePress) {
      onMorePress();
    }
  };

  const getHeaderBackground = () => {
    if (transparent) {
      return { backgroundColor: 'transparent' };
    }
    return { backgroundColor: theme.colors.background };
  };

  const containerStyles = [
    styles.container,
    getHeaderBackground(),
    elevated && styles.elevated,
    style,
  ];

  const titleStyles = [
    styles.title,
    { color: theme.colors.text },
    titleStyle,
  ];

  const renderLeft = () => {
    if (showBack) {
      return (
        <TouchableOpacity
          style={styles.iconButton}
          onPress={handleBackPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft size={24} color={theme.colors.text} />
        </TouchableOpacity>
      );
    }

    if (showMenu) {
      return (
        <TouchableOpacity
          style={styles.iconButton}
          onPress={handleMenuPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Menu size={24} color={theme.colors.text} />
        </TouchableOpacity>
      );
    }

    return <View style={styles.iconPlaceholder} />;
  };

  const renderRight = () => {
    if (rightContent) {
      return rightContent;
    }

    return (
      <View style={styles.rightIcons}>
        {showSearch && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleSearchPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Search size={22} color={theme.colors.text} />
          </TouchableOpacity>
        )}
        
        {showNotifications && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleNotificationsPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Bell size={22} color={theme.colors.text} />
            {/* Notification badge */}
            <View style={[styles.notificationBadge, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.notificationText}>3</Text>
            </View>
          </TouchableOpacity>
        )}
        
        {showMore && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleMorePress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MoreVertical size={22} color={theme.colors.text} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderTitle = () => {
    if (typeof title === 'string') {
      return <Text style={titleStyles} numberOfLines={1}>{title}</Text>;
    }
    
    if (React.isValidElement(title)) {
      return title;
    }
    
    return null;
  };

  return (
    <View style={containerStyles}>
      <StatusBar
        barStyle={theme.isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={transparent ? 'transparent' : theme.colors.background}
        translucent={transparent}
      />
      
      <View style={styles.content}>
        {renderLeft()}
        
        <View style={styles.titleContainer}>
          {renderTitle()}
        </View>
        
        {renderRight()}
      </View>
    </View>
  );
};

const HeaderWithSearch = ({ onSearchPress, placeholder = 'Search...', ...props }) => {
  const theme = useTheme();
  const navigation = useNavigation();

  const handleSearchPress = () => {
    if (onSearchPress) {
      onSearchPress();
    } else {
      navigation.navigate('Search');
    }
  };

  return (
    <Header
      {...props}
      rightContent={
        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleSearchPress}
        >
          <Search size={20} color={theme.colors.textSecondary} />
          <Text style={[styles.searchPlaceholder, { color: theme.colors.textSecondary }]}>
            {placeholder}
          </Text>
        </TouchableOpacity>
      }
    />
  );
};

const HeaderWithProfile = ({ user, onProfilePress, ...props }) => {
  const theme = useTheme();
  const navigation = useNavigation();

  const handleProfilePress = () => {
    if (onProfilePress) {
      onProfilePress();
    } else {
      navigation.navigate('Profile');
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map(part => part.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  };

  return (
    <Header
      {...props}
      rightContent={
        <TouchableOpacity
          style={styles.profileButton}
          onPress={handleProfilePress}
        >
          <View style={[styles.profileAvatar, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.profileInitials}>{getInitials(user?.name)}</Text>
          </View>
        </TouchableOpacity>
      }
    />
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight + 10,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconPlaceholder: {
    width: 40,
  },
  titleContainer: {
    flex: 1,
    marginHorizontal: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  searchButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 200,
  },
  searchPlaceholder: {
    marginLeft: 8,
    fontSize: 14,
    flex: 1,
  },
  profileButton: {
    padding: 4,
  },
  profileAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitials: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

Header.Search = HeaderWithSearch;
Header.Profile = HeaderWithProfile;

export default Header;