import React from 'react';
import {
  View,
  ActivityIndicator,
  StyleSheet,
  Text,
  Modal,
} from 'react-native';
import { useTheme } from '../../config/theme';
import { LucideIcon } from 'lucide-react-native';

const Loading = ({
  visible = false,
  size = 'large',
  color,
  text,
  overlay = true,
  icon: Icon,
  iconSize = 32,
  style,
  textStyle,
  ...props
}) => {
  const theme = useTheme();
  const spinnerColor = color || theme.colors.primary;

  const getSize = () => {
    switch (size) {
      case 'small':
        return 'small';
      case 'medium':
        return 'small';
      case 'large':
      default:
        return 'large';
    }
  };

  const spinnerSize = getSize();

  const renderSpinner = () => {
    if (Icon) {
      return (
        <Icon
          size={iconSize}
          color={spinnerColor}
          style={styles.icon}
        />
      );
    }

    return (
      <ActivityIndicator
        size={spinnerSize}
        color={spinnerColor}
        {...props}
      />
    );
  };

  const content = (
    <View style={[styles.container, style]}>
      {renderSpinner()}
      {text && (
        <Text
          style={[
            styles.text,
            {
              color: theme.colors.textSecondary,
            },
            textStyle,
          ]}
        >
          {text}
        </Text>
      )}
    </View>
  );

  if (overlay) {
    return (
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.overlay}>
          <View style={styles.overlayContent}>
            {content}
          </View>
        </View>
      </Modal>
    );
  }

  return visible ? content : null;
};

const FullScreenLoading = ({ visible, text, ...props }) => {
  const theme = useTheme();

  if (!visible) return null;

  return (
    <View style={[styles.fullScreen, { backgroundColor: theme.colors.background }]}>
      <Loading visible={true} size="large" text={text} overlay={false} {...props} />
    </View>
  );
};

const SkeletonLoader = ({ width = '100%', height = 20, style }) => {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.skeleton,
        {
          width,
          height,
          backgroundColor: theme.colors.surface,
        },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    minWidth: 120,
    minHeight: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  icon: {
    marginBottom: 12,
  },
  skeleton: {
    borderRadius: 4,
    overflow: 'hidden',
  },
});

Loading.FullScreen = FullScreenLoading;
Loading.Skeleton = SkeletonLoader;

export default Loading;