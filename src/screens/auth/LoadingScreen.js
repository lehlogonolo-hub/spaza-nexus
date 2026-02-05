import React from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../config/theme';
import { Store } from 'lucide-react-native';

const LoadingScreen = () => {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <View style={[styles.logo, { backgroundColor: theme.colors.primary }]}>
          <Store size={48} color="#FFFFFF" />
        </View>
        
        <View style={styles.spinnerContainer}>
          <ActivityIndicator 
            size="large" 
            color={theme.colors.primary} 
            style={styles.spinner}
          />
        </View>
        
        <View style={styles.textContainer}>
          <View style={[styles.textLine, { backgroundColor: theme.colors.surface }]} />
          <View style={[styles.textLine, { backgroundColor: theme.colors.surface, width: '60%' }]} />
          <View style={[styles.textLine, { backgroundColor: theme.colors.surface, width: '40%' }]} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    padding: 32,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  spinnerContainer: {
    marginBottom: 32,
  },
  spinner: {
    transform: [{ scale: 1.2 }],
  },
  textContainer: {
    alignItems: 'center',
    width: 200,
  },
  textLine: {
    height: 12,
    borderRadius: 6,
    marginBottom: 8,
    width: '80%',
  },
});

export default LoadingScreen;