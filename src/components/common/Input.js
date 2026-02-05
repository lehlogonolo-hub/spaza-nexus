import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import { useTheme } from '../../config/theme';
import { LucideIcon } from 'lucide-react-native';

const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry = false,
  icon: Icon,
  iconPosition = 'left',
  onIconPress,
  multiline = false,
  numberOfLines = 1,
  disabled = false,
  style,
  inputStyle,
  labelStyle,
  errorStyle,
  required = false,
  ...props
}) => {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const getBorderColor = () => {
    if (error) return theme.colors.danger;
    if (isFocused) return theme.colors.primary;
    return theme.colors.border;
  };

  const getIconColor = () => {
    if (error) return theme.colors.danger;
    if (isFocused) return theme.colors.primary;
    return theme.colors.textSecondary;
  };

  const containerStyles = [
    styles.container,
    { borderColor: getBorderColor() },
    multiline && styles.multilineContainer,
    disabled && styles.disabled,
    style,
  ];

  const inputStyles = [
    styles.input,
    {
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
    },
    multiline && styles.multilineInput,
    disabled && { color: theme.colors.textSecondary },
    inputStyle,
  ];

  const labelStyles = [
    styles.label,
    {
      color: theme.colors.textSecondary,
    },
    labelStyle,
  ];

  const errorStyles = [
    styles.error,
    {
      color: theme.colors.danger,
    },
    errorStyle,
  ];

  const iconColor = getIconColor();

  const renderIcon = () => {
    if (!Icon) return null;

    const iconElement = (
      <Icon
        size={20}
        color={iconColor}
        style={iconPosition === 'left' ? styles.iconLeft : styles.iconRight}
      />
    );

    if (onIconPress) {
      return (
        <TouchableOpacity onPress={onIconPress} style={styles.iconTouchable}>
          {iconElement}
        </TouchableOpacity>
      );
    }

    return iconElement;
  };

  const renderPasswordToggle = () => {
    if (!secureTextEntry) return null;

    return (
      <TouchableOpacity
        onPress={togglePasswordVisibility}
        style={styles.passwordToggle}
      >
        <Text style={[styles.passwordToggleText, { color: iconColor }]}>
          {showPassword ? 'Hide' : 'Show'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.wrapper}>
      {label && (
        <View style={styles.labelContainer}>
          <Text style={labelStyles}>{label}</Text>
          {required && <Text style={styles.required}> *</Text>}
        </View>
      )}
      
      <View style={containerStyles}>
        {iconPosition === 'left' && renderIcon()}
        
        <TextInput
          style={inputStyles}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textSecondary}
          secureTextEntry={secureTextEntry && !showPassword}
          onFocus={handleFocus}
          onBlur={handleBlur}
          multiline={multiline}
          numberOfLines={multiline ? numberOfLines : 1}
          editable={!disabled}
          selectionColor={theme.colors.primary}
          {...props}
        />
        
        {iconPosition === 'right' && renderIcon()}
        {renderPasswordToggle()}
      </View>
      
      {error && <Text style={errorStyles}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  multilineContainer: {
    minHeight: 100,
    alignItems: 'flex-start',
    paddingTop: 12,
  },
  disabled: {
    opacity: 0.6,
  },
  labelContainer: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  required: {
    color: '#EF4444',
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 0,
  },
  multilineInput: {
    textAlignVertical: 'top',
    paddingTop: 0,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  iconTouchable: {
    padding: 4,
  },
  passwordToggle: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  passwordToggleText: {
    fontSize: 14,
    fontWeight: '500',
  },
  error: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
});

export default Input;