import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  theme: 'light',
  language: 'en',
  notifications: {
    enabled: true,
    sound: true,
    vibration: true,
    orderUpdates: true,
    promotions: true,
    communityUpdates: false,
  },
  location: {
    enabled: false,
    latitude: null,
    longitude: null,
    address: null,
  },
  offlineMode: false,
  isLoading: false,
  error: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
    setNotificationSettings: (state, action) => {
      state.notifications = { ...state.notifications, ...action.payload };
    },
    setLocation: (state, action) => {
      state.location = { ...state.location, ...action.payload };
    },
    setOfflineMode: (state, action) => {
      state.offlineMode = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetUI: () => initialState,
  },
});

export const {
  setTheme,
  toggleTheme,
  setLanguage,
  setNotificationSettings,
  setLocation,
  setOfflineMode,
  setLoading,
  setError,
  clearError,
  resetUI,
} = uiSlice.actions;

export const selectTheme = (state) => state.ui.theme;
export const selectLanguage = (state) => state.ui.language;
export const selectNotificationSettings = (state) => state.ui.notifications;
export const selectLocation = (state) => state.ui.location;
export const selectOfflineMode = (state) => state.ui.offlineMode;
export const selectIsLoading = (state) => state.ui.isLoading;
export const selectError = (state) => state.ui.error;
export const selectIsDarkMode = (state) => state.ui.theme === 'dark';

export default uiSlice.reducer;