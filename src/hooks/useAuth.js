import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth as useFirebaseAuth } from '../context/AuthContext';
import { 
  setUser, 
  setToken, 
  setLoading, 
  setError, 
  updateUserProfile as updateReduxProfile,
  logout as logoutRedux,
  clearError 
} from '../store/slices/authSlice';
import { authService } from '../services/authService';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { 
    user: firebaseUser, 
    signInWithPhoneNumber: firebaseSignIn,
    verifyCode: firebaseVerify,
    registerUser: firebaseRegister,
    completeRegistration: firebaseCompleteRegistration,
    signOut: firebaseSignOut,
    updateProfile: firebaseUpdateProfile,
  } = useFirebaseAuth();
  
  const user = useSelector(state => state.auth.user);
  const token = useSelector(state => state.auth.token);
  const isLoading = useSelector(state => state.auth.isLoading);
  const error = useSelector(state => state.auth.error);
  const isAuthenticated = useSelector(state => state.auth.isAuthenticated);

  // Sync Firebase user with Redux
  useEffect(() => {
    if (firebaseUser && !user) {
      dispatch(setUser(firebaseUser));
    } else if (!firebaseUser && user) {
      dispatch(logoutRedux());
    }
  }, [firebaseUser, user, dispatch]);

  const signInWithPhoneNumber = async (phoneNumber) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      const confirmation = await firebaseSignIn(phoneNumber);
      return confirmation;
    } catch (error) {
      dispatch(setError(error.message));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const verifyPhoneCode = async (confirmation, code) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      const userCredential = await firebaseVerify(confirmation, code);
      
      // Get user profile from Firestore
      const userProfile = await authService.getUserProfile(userCredential.uid);
      
      if (userProfile) {
        dispatch(setUser(userProfile));
        return userProfile;
      }
      
      throw new Error('User profile not found');
    } catch (error) {
      dispatch(setError(error.message));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const registerWithPhone = async (userData, phoneNumber) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      const result = await firebaseRegister(userData, phoneNumber);
      return result;
    } catch (error) {
      dispatch(setError(error.message));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const completeRegistrationWithCode = async (confirmation, code, userData) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      const userProfile = await firebaseCompleteRegistration(confirmation, code, userData);
      dispatch(setUser(userProfile));
      return userProfile;
    } catch (error) {
      dispatch(setError(error.message));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const logout = async () => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      await firebaseSignOut();
      dispatch(logoutRedux());
    } catch (error) {
      dispatch(setError(error.message));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const updateProfile = async (updates) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      await firebaseUpdateProfile(updates);
      dispatch(updateReduxProfile(updates));
    } catch (error) {
      dispatch(setError(error.message));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const checkPhoneNumberExists = async (phoneNumber) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      const exists = await authService.checkPhoneNumberExists(phoneNumber);
      return exists;
    } catch (error) {
      dispatch(setError(error.message));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const deleteAccount = async () => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      await authService.deleteUserAccount(user.id);
      dispatch(logoutRedux());
    } catch (error) {
      dispatch(setError(error.message));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const sendPasswordReset = async (email) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      await authService.sendPasswordResetEmail(email);
    } catch (error) {
      dispatch(setError(error.message));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const refreshUserProfile = async () => {
    try {
      if (!user?.id) return;
      
      dispatch(setLoading(true));
      const updatedProfile = await authService.getUserProfile(user.id);
      
      if (updatedProfile) {
        dispatch(setUser(updatedProfile));
      }
    } catch (error) {
      console.error('Error refreshing profile:', error);
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    // State
    user,
    token,
    isLoading,
    error,
    isAuthenticated,
    
    // Actions
    signInWithPhoneNumber,
    verifyPhoneCode,
    registerWithPhone,
    completeRegistrationWithCode,
    logout,
    updateProfile,
    checkPhoneNumberExists,
    deleteAccount,
    sendPasswordReset,
    refreshUserProfile,
    clearError: () => dispatch(clearError()),
  };
};