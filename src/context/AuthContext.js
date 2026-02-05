import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(onAuthStateChanged);
    return subscriber;
  }, []);

  const onAuthStateChanged = async (firebaseUser) => {
    if (firebaseUser) {
      const userDoc = await firestore()
        .collection('users')
        .doc(firebaseUser.uid)
        .get();
      
      if (userDoc.exists) {
        setUser({
          id: firebaseUser.uid,
          ...userDoc.data(),
          phoneNumber: firebaseUser.phoneNumber,
        });
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  };

  const signInWithPhoneNumber = async (phoneNumber) => {
    try {
      const formattedPhone = phoneNumber.startsWith('+') 
        ? phoneNumber 
        : `+27${phoneNumber.slice(1)}`;
      
      const confirmation = await auth().signInWithPhoneNumber(formattedPhone);
      return confirmation;
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  };

  const verifyCode = async (confirmation, code) => {
    try {
      const userCredential = await confirmation.confirm(code);
      return userCredential.user;
    } catch (error) {
      console.error('Verification error:', error);
      throw error;
    }
  };

  const registerUser = async (userData, phoneNumber) => {
    try {
      const formattedPhone = phoneNumber.startsWith('+') 
        ? phoneNumber 
        : `+27${phoneNumber.slice(1)}`;
      
      const confirmation = await auth().signInWithPhoneNumber(formattedPhone);
      
      return {
        confirmation,
        userData: {
          ...userData,
          phone: formattedPhone,
          createdAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        }
      };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  const completeRegistration = async (confirmation, code, userData) => {
    try {
      const userCredential = await confirmation.confirm(code);
      const { uid } = userCredential.user;
      
      await firestore()
        .collection('users')
        .doc(uid)
        .set({
          id: uid,
          ...userData,
          verified: true,
          createdAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      
      return { uid, ...userData };
    } catch (error) {
      console.error('Complete registration error:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await auth().signOut();
      await AsyncStorage.clear();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  const updateProfile = async (updates) => {
    try {
      const userId = user.id;
      await firestore()
        .collection('users')
        .doc(userId)
        .update({
          ...updates,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      
      setUser(prev => ({ ...prev, ...updates }));
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  };

  const value = {
    user,
    loading,
    signInWithPhoneNumber,
    verifyCode,
    registerUser,
    completeRegistration,
    signOut,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};