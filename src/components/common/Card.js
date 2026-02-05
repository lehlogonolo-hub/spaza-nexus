import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';
import { useTheme } from '../../config/theme';

const Card = ({
  children,
  onPress,
  style,
  elevation = 'sm',
  bordered = true,
  rounded = true,
  ...props
}) => {
  const theme = useTheme();

  const getElevationStyles = () => {
    switch (elevation) {
      case 'none':
        return {};
      case 'sm':
        return theme.shadows.sm;
      case 'md':
        return theme.shadows.md;
      case 'lg':
        return theme.shadows.lg;
      case 'xl':
        return theme.shadows.xl;
      default:
        return theme.shadows.sm;
    }
  };

  const containerStyles = [
    styles.container,
    {
      backgroundColor: theme.colors.card,
    },
    bordered && {
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    rounded && {
      borderRadius: theme.borderRadius.lg,
    },
    getElevationStyles(),
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        style={containerStyles}
        onPress={onPress}
        activeOpacity={0.7}
        {...props}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={containerStyles} {...props}>
      {children}
    </View>
  );
};

const CardHeader = ({ children, style }) => {
  return <View style={[styles.header, style]}>{children}</View>;
};

const CardBody = ({ children, style }) => {
  return <View style={[styles.body, style]}>{children}</View>;
};

const CardFooter = ({ children, style }) => {
  return <View style={[styles.footer, style]}>{children}</View>;
};

const CardTitle = ({ children, style }) => {
  const theme = useTheme();
  return (
    <View style={[styles.titleContainer, style]}>
      {typeof children === 'string' ? (
        <Text
          style={[
            styles.title,
            {
              color: theme.colors.text,
              fontSize: theme.typography.h3.fontSize,
              fontWeight: theme.typography.h3.fontWeight,
            },
          ]}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
};

const CardSubtitle = ({ children, style }) => {
  const theme = useTheme();
  return (
    <View style={[styles.subtitleContainer, style]}>
      {typeof children === 'string' ? (
        <Text
          style={[
            styles.subtitle,
            {
              color: theme.colors.textSecondary,
              fontSize: theme.typography.body2.fontSize,
              fontWeight: theme.typography.body2.fontWeight,
            },
          ]}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  body: {
    padding: 16,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  titleContainer: {
    marginBottom: 4,
  },
  title: {
    fontWeight: '600',
  },
  subtitleContainer: {
    marginBottom: 8,
  },
  subtitle: {
    opacity: 0.7,
  },
});

Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;
Card.Title = CardTitle;
Card.Subtitle = CardSubtitle;

export default Card;