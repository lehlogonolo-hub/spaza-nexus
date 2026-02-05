import { auth, firestore } from '../config/firebase';
import { authService } from '../services/authService';
import { storageService } from '../services/storageService';

export const authAPI = {
  // Check if user exists by phone number
  checkUserExists: async (phoneNumber) => {
    try {
      return await authService.checkPhoneNumberExists(phoneNumber);
    } catch (error) {
      console.error('Error checking user exists:', error);
      throw error;
    }
  },

  // Send OTP to phone number
  sendOTP: async (phoneNumber) => {
    try {
      const formattedPhone = phoneNumber.startsWith('+') 
        ? phoneNumber 
        : `+27${phoneNumber.slice(1)}`;
      
      const confirmation = await auth().signInWithPhoneNumber(formattedPhone);
      return { success: true, confirmation };
    } catch (error) {
      console.error('Error sending OTP:', error);
      
      // Handle specific Firebase errors
      let message = 'Failed to send verification code';
      
      switch (error.code) {
        case 'auth/invalid-phone-number':
          message = 'Invalid phone number format';
          break;
        case 'auth/too-many-requests':
          message = 'Too many attempts. Please try again later';
          break;
        case 'auth/quota-exceeded':
          message = 'SMS quota exceeded. Please try again later';
          break;
        case 'auth/user-disabled':
          message = 'This account has been disabled';
          break;
      }
      
      throw new Error(message);
    }
  },

  // Verify OTP
  verifyOTP: async (confirmation, code) => {
    try {
      const userCredential = await confirmation.confirm(code);
      return { success: true, user: userCredential.user };
    } catch (error) {
      console.error('Error verifying OTP:', error);
      
      let message = 'Invalid verification code';
      
      switch (error.code) {
        case 'auth/invalid-verification-code':
          message = 'Invalid verification code';
          break;
        case 'auth/code-expired':
          message = 'Verification code has expired';
          break;
        case 'auth/invalid-verification-id':
          message = 'Invalid verification session';
          break;
      }
      
      throw new Error(message);
    }
  },

  // Register new user
  registerUser: async (userData, phoneNumber) => {
    try {
      const formattedPhone = phoneNumber.startsWith('+') 
        ? phoneNumber 
        : `+27${phoneNumber.slice(1)}`;
      
      // Check if user already exists
      const userExists = await authService.checkPhoneNumberExists(formattedPhone);
      if (userExists) {
        throw new Error('User with this phone number already exists');
      }
      
      // Send OTP
      const confirmation = await auth().signInWithPhoneNumber(formattedPhone);
      
      // Store registration data temporarily
      const registrationData = {
        ...userData,
        phone: formattedPhone,
        createdAt: new Date().toISOString(),
      };
      
      await storageService.setItem('@pending_registration', registrationData);
      
      return { success: true, confirmation };
    } catch (error) {
      console.error('Error registering user:', error);
      throw error;
    }
  },

  // Complete registration
  completeRegistration: async (confirmation, code) => {
    try {
      // Verify OTP first
      const { user } = await authAPI.verifyOTP(confirmation, code);
      
      // Get registration data
      const registrationData = await storageService.getItem('@pending_registration');
      if (!registrationData) {
        throw new Error('Registration data not found');
      }
      
      // Create user document in Firestore
      const userDoc = {
        id: user.uid,
        ...registrationData,
        phoneNumber: user.phoneNumber,
        verified: true,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };
      
      await firestore()
        .collection('users')
        .doc(user.uid)
        .set(userDoc);
      
      // Clear pending registration data
      await storageService.removeItem('@pending_registration');
      
      return { success: true, user: userDoc };
    } catch (error) {
      console.error('Error completing registration:', error);
      throw error;
    }
  },

  // Login user
  loginUser: async (phoneNumber) => {
    try {
      const formattedPhone = phoneNumber.startsWith('+') 
        ? phoneNumber 
        : `+27${phoneNumber.slice(1)}`;
      
      const confirmation = await auth().signInWithPhoneNumber(formattedPhone);
      return { success: true, confirmation };
    } catch (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  },

  // Complete login
  completeLogin: async (confirmation, code) => {
    try {
      const { user } = await authAPI.verifyOTP(confirmation, code);
      
      // Get user data from Firestore
      const userDoc = await firestore()
        .collection('users')
        .doc(user.uid)
        .get();
      
      if (!userDoc.exists) {
        throw new Error('User not found in database');
      }
      
      const userData = {
        id: userDoc.id,
        ...userDoc.data(),
      };
      
      return { success: true, user: userData };
    } catch (error) {
      console.error('Error completing login:', error);
      throw error;
    }
  },

  // Get current user
  getCurrentUser: async () => {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        return null;
      }
      
      const userDoc = await firestore()
        .collection('users')
        .doc(currentUser.uid)
        .get();
      
      if (!userDoc.exists) {
        return null;
      }
      
      return {
        id: userDoc.id,
        ...userDoc.data(),
      };
    } catch (error) {
      console.error('Error getting current user:', error);
      throw error;
    }
  },

  // Update user profile
  updateProfile: async (userId, updates) => {
    try {
      await firestore()
        .collection('users')
        .doc(userId)
        .update({
          ...updates,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      
      // Get updated user data
      const userDoc = await firestore()
        .collection('users')
        .doc(userId)
        .get();
      
      return {
        id: userDoc.id,
        ...userDoc.data(),
      };
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  },

  // Update phone number
  updatePhoneNumber: async (userId, newPhoneNumber) => {
    try {
      const formattedPhone = newPhoneNumber.startsWith('+') 
        ? newPhoneNumber 
        : `+27${newPhoneNumber.slice(1)}`;
      
      // Check if phone number already exists
      const usersRef = firestore().collection('users');
      const snapshot = await usersRef
        .where('phone', '==', formattedPhone)
        .limit(1)
        .get();
      
      if (!snapshot.empty) {
        throw new Error('Phone number already registered');
      }
      
      // Send OTP for verification
      const confirmation = await auth().signInWithPhoneNumber(formattedPhone);
      
      // Store update data temporarily
      await storageService.setItem('@pending_phone_update', {
        userId,
        newPhone: formattedPhone,
        confirmation,
      });
      
      return { success: true, confirmation };
    } catch (error) {
      console.error('Error updating phone number:', error);
      throw error;
    }
  },

  // Verify phone update
  verifyPhoneUpdate: async (code) => {
    try {
      const updateData = await storageService.getItem('@pending_phone_update');
      if (!updateData) {
        throw new Error('Update session not found');
      }
      
      const { userId, newPhone, confirmation } = updateData;
      
      // Verify OTP
      const { user } = await authAPI.verifyOTP(confirmation, code);
      
      // Update user document
      await firestore()
        .collection('users')
        .doc(userId)
        .update({
          phone: newPhone,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      
      // Clear temporary data
      await storageService.removeItem('@pending_phone_update');
      
      return { success: true };
    } catch (error) {
      console.error('Error verifying phone update:', error);
      throw error;
    }
  },

  // Logout
  logout: async () => {
    try {
      await auth().signOut();
      await storageService.clearAll();
      return { success: true };
    } catch (error) {
      console.error('Error logging out:', error);
      throw error;
    }
  },

  // Delete account
  deleteAccount: async (userId) => {
    try {
      const user = auth().currentUser;
      
      if (!user || user.uid !== userId) {
        throw new Error('Unauthorized');
      }
      
      // Delete user document
      await firestore()
        .collection('users')
        .doc(userId)
        .delete();
      
      // Delete user from authentication
      await user.delete();
      
      // Clear all local data
      await storageService.clearAll();
      
      return { success: true };
    } catch (error) {
      console.error('Error deleting account:', error);
      throw error;
    }
  },

  // Request password reset (for email users)
  requestPasswordReset: async (email) => {
    try {
      await auth().sendPasswordResetEmail(email);
      return { success: true };
    } catch (error) {
      console.error('Error requesting password reset:', error);
      throw error;
    }
  },

  // Change password (for email users)
  changePassword: async (currentPassword, newPassword) => {
    try {
      const user = auth().currentUser;
      const email = user.email;
      
      // Re-authenticate user
      const credential = auth.EmailAuthProvider.credential(email, currentPassword);
      await user.reauthenticateWithCredential(credential);
      
      // Update password
      await user.updatePassword(newPassword);
      
      return { success: true };
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  },

  // Check authentication status
  checkAuthStatus: async () => {
    return new Promise((resolve) => {
      const unsubscribe = auth().onAuthStateChanged(async (user) => {
        unsubscribe();
        
        if (!user) {
          resolve({ isAuthenticated: false, user: null });
          return;
        }
        
        try {
          const userDoc = await firestore()
            .collection('users')
            .doc(user.uid)
            .get();
          
          if (!userDoc.exists) {
            resolve({ isAuthenticated: false, user: null });
            return;
          }
          
          const userData = {
            id: userDoc.id,
            ...userDoc.data(),
          };
          
          resolve({ isAuthenticated: true, user: userData });
        } catch (error) {
          console.error('Error checking auth status:', error);
          resolve({ isAuthenticated: false, user: null });
        }
      });
    });
  },

  // Link email to account
  linkEmailAccount: async (email, password) => {
    try {
      const user = auth().currentUser;
      
      // Create credential
      const credential = auth.EmailAuthProvider.credential(email, password);
      
      // Link credential
      await user.linkWithCredential(credential);
      
      // Update user document
      await firestore()
        .collection('users')
        .doc(user.uid)
        .update({
          email,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      
      return { success: true };
    } catch (error) {
      console.error('Error linking email account:', error);
      throw error;
    }
  },

  // Get user by ID
  getUserById: async (userId) => {
    try {
      const userDoc = await firestore()
        .collection('users')
        .doc(userId)
        .get();
      
      if (!userDoc.exists) {
        return null;
      }
      
      return {
        id: userDoc.id,
        ...userDoc.data(),
      };
    } catch (error) {
      console.error('Error getting user by ID:', error);
      throw error;
    }
  },

  // Search users
  searchUsers: async (query, limit = 10) => {
    try {
      let usersRef = firestore().collection('users');
      
      // Search by name or phone
      const snapshot = await usersRef
        .where('name', '>=', query)
        .where('name', '<=', query + '\uf8ff')
        .limit(limit)
        .get();
      
      const users = [];
      snapshot.forEach((doc) => {
        users.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      return users;
    } catch (error) {
      console.error('Error searching users:', error);
      throw error;
    }
  },
};