import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';

// Firebase configuration
export const firebaseConfig = {
  // Your Firebase config from firebase console
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Firebase collections
export const COLLECTIONS = {
  USERS: 'users',
  PRODUCTS: 'products',
  ORDERS: 'orders',
  NOTICES: 'notices',
  SHOPS: 'shops',
  CATEGORIES: 'categories',
};

// Firebase storage paths
export const STORAGE_PATHS = {
  PRODUCT_IMAGES: 'product-images',
  SHOP_LOGOS: 'shop-logos',
  USER_AVATARS: 'user-avatars',
};

export { auth, firestore, storage };