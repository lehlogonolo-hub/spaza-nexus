import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../config/constants';

export const storageService = {
  // User data
  async saveUserData(userData) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
      return true;
    } catch (error) {
      console.error('Error saving user data:', error);
      throw error;
    }
  },
  
  async getUserData() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      throw error;
    }
  },
  
  async clearUserData() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
      return true;
    } catch (error) {
      console.error('Error clearing user data:', error);
      throw error;
    }
  },
  
  // Cart items
  async saveCartItems(cartItems) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CART_ITEMS, JSON.stringify(cartItems));
      return true;
    } catch (error) {
      console.error('Error saving cart items:', error);
      throw error;
    }
  },
  
  async getCartItems() {
    try {
      const items = await AsyncStorage.getItem(STORAGE_KEYS.CART_ITEMS);
      return items ? JSON.parse(items) : [];
    } catch (error) {
      console.error('Error getting cart items:', error);
      throw error;
    }
  },
  
  async clearCartItems() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.CART_ITEMS);
      return true;
    } catch (error) {
      console.error('Error clearing cart items:', error);
      throw error;
    }
  },
  
  // Recent searches
  async saveRecentSearch(searchTerm) {
    try {
      const searches = await this.getRecentSearches();
      const updatedSearches = [searchTerm, ...searches.filter(s => s !== searchTerm)].slice(0, 10);
      await AsyncStorage.setItem(STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(updatedSearches));
      return true;
    } catch (error) {
      console.error('Error saving recent search:', error);
      throw error;
    }
  },
  
  async getRecentSearches() {
    try {
      const searches = await AsyncStorage.getItem(STORAGE_KEYS.RECENT_SEARCHES);
      return searches ? JSON.parse(searches) : [];
    } catch (error) {
      console.error('Error getting recent searches:', error);
      throw error;
    }
  },
  
  async clearRecentSearches() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.RECENT_SEARCHES);
      return true;
    } catch (error) {
      console.error('Error clearing recent searches:', error);
      throw error;
    }
  },
  
  // Favorite products
  async saveFavoriteProduct(productId) {
    try {
      const favorites = await this.getFavoriteProducts();
      if (!favorites.includes(productId)) {
        favorites.push(productId);
        await AsyncStorage.setItem(STORAGE_KEYS.FAVORITE_PRODUCTS, JSON.stringify(favorites));
      }
      return true;
    } catch (error) {
      console.error('Error saving favorite product:', error);
      throw error;
    }
  },
  
  async removeFavoriteProduct(productId) {
    try {
      const favorites = await this.getFavoriteProducts();
      const updatedFavorites = favorites.filter(id => id !== productId);
      await AsyncStorage.setItem(STORAGE_KEYS.FAVORITE_PRODUCTS, JSON.stringify(updatedFavorites));
      return true;
    } catch (error) {
      console.error('Error removing favorite product:', error);
      throw error;
    }
  },
  
  async getFavoriteProducts() {
    try {
      const favorites = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITE_PRODUCTS);
      return favorites ? JSON.parse(favorites) : [];
    } catch (error) {
      console.error('Error getting favorite products:', error);
      throw error;
    }
  },
  
  async isProductFavorite(productId) {
    try {
      const favorites = await this.getFavoriteProducts();
      return favorites.includes(productId);
    } catch (error) {
      console.error('Error checking favorite product:', error);
      return false;
    }
  },
  
  // App settings
  async saveSettings(settings) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('Error saving settings:', error);
      throw error;
    }
  },
  
  async getSettings() {
    try {
      const settings = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return settings ? JSON.parse(settings) : {};
    } catch (error) {
      console.error('Error getting settings:', error);
      throw error;
    }
  },
  
  async updateSettings(updates) {
    try {
      const currentSettings = await this.getSettings();
      const newSettings = { ...currentSettings, ...updates };
      await this.saveSettings(newSettings);
      return newSettings;
    } catch (error) {
      console.error('Error updating settings:', error);
      throw error;
    }
  },
  
  // Generic storage methods
  async setItem(key, value) {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error setting item ${key}:`, error);
      throw error;
    }
  },
  
  async getItem(key) {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error(`Error getting item ${key}:`, error);
      throw error;
    }
  },
  
  async removeItem(key) {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing item ${key}:`, error);
      throw error;
    }
  },
  
  async clearAll() {
    try {
      await AsyncStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing all storage:', error);
      throw error;
    }
  },
  
  // Data migration
  async migrateData(fromVersion, toVersion) {
    try {
      console.log(`Migrating data from v${fromVersion} to v${toVersion}`);
      
      // Handle specific migration scenarios
      if (fromVersion < 2 && toVersion >= 2) {
        // Migration for version 2 changes
        await this.migrateToV2();
      }
      
      // Add more migration steps as needed
      
      return true;
    } catch (error) {
      console.error('Error migrating data:', error);
      throw error;
    }
  },
  
  async migrateToV2() {
    try {
      // Example migration: convert old cart format to new format
      const oldCart = await AsyncStorage.getItem('cart');
      if (oldCart) {
        const cartData = JSON.parse(oldCart);
        // Transform data as needed
        const newCart = cartData.map(item => ({
          ...item,
          // Add new fields or transform existing ones
          addedAt: item.addedAt || Date.now(),
        }));
        
        await AsyncStorage.removeItem('cart');
        await AsyncStorage.setItem(STORAGE_KEYS.CART_ITEMS, JSON.stringify(newCart));
      }
      
      return true;
    } catch (error) {
      console.error('Error migrating to v2:', error);
      throw error;
    }
  },
};