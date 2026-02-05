import { auth, firestore, COLLECTIONS } from '../config/firebase';

export const authService = {
  // Check if phone number exists
  async checkPhoneNumberExists(phoneNumber) {
    try {
      const formattedPhone = phoneNumber.startsWith('+') 
        ? phoneNumber 
        : `+27${phoneNumber.slice(1)}`;
      
      const usersRef = firestore().collection(COLLECTIONS.USERS);
      const snapshot = await usersRef
        .where('phone', '==', formattedPhone)
        .limit(1)
        .get();
      
      return !snapshot.empty;
    } catch (error) {
      console.error('Error checking phone number:', error);
      return false;
    }
  },

  // Update user profile
  async updateUserProfile(userId, updates) {
    try {
      await firestore()
        .collection(COLLECTIONS.USERS)
        .doc(userId)
        .update({
          ...updates,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      return true;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  },

  // Get user profile
  async getUserProfile(userId) {
    try {
      const doc = await firestore()
        .collection(COLLECTIONS.USERS)
        .doc(userId)
        .get();
      
      if (doc.exists) {
        return { id: doc.id, ...doc.data() };
      }
      return null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  },

  // Delete user account
  async deleteUserAccount(userId) {
    try {
      const user = auth().currentUser;
      
      // Delete from Firestore
      await firestore()
        .collection(COLLECTIONS.USERS)
        .doc(userId)
        .delete();
      
      // Delete from Auth
      await user.delete();
      
      return true;
    } catch (error) {
      console.error('Error deleting account:', error);
      throw error;
    }
  },

  // Send password reset email (for email users)
  async sendPasswordResetEmail(email) {
    try {
      await auth().sendPasswordResetEmail(email);
      return true;
    } catch (error) {
      console.error('Error sending reset email:', error);
      throw error;
    }
  },

  // Link phone number to existing account
  async linkPhoneNumber(user, phoneNumber) {
    try {
      const provider = auth.PhoneAuthProvider;
      const confirmation = await provider.verifyPhoneNumber(
        phoneNumber,
        user.multiFactor.session
      );
      return confirmation;
    } catch (error) {
      console.error('Error linking phone number:', error);
      throw error;
    }
  },
};