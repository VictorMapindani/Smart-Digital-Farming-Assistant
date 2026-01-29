import { auth, firestore } from '../config/firebase';
import { User, UserType } from '../types';

export const authService = {
  // Register new user
  register: async (
    email: string,
    password: string,
    name: string,
    userType: UserType,
    phone?: string,
  ): Promise<User> => {
    try {
      // Create auth user
      const userCredential = await auth().createUserWithEmailAndPassword(
        email,
        password,
      );
      const userId = userCredential.user.uid;

      // Create user document in Firestore
      const userData: Omit<User, 'id'> = {
        email,
        name,
        userType,
        ...(phone && { phone }),
        createdAt: new Date(),
        rating: 0,
        totalRatings: 0,
      };

      await firestore().collection('users').doc(userId).set(userData);

      return {
        id: userId,
        ...userData,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed');
    }
  },

  // Login
  login: async (email: string, password: string): Promise<User> => {
    try {
      await auth().signInWithEmailAndPassword(email, password);
      const userId = auth().currentUser?.uid;
      if (!userId) throw new Error('User not found');

      const userDoc = await firestore().collection('users').doc(userId).get();
      if (!userDoc.exists) throw new Error('User data not found');

      return {
        id: userId,
        ...(userDoc.data() as Omit<User, 'id'>),
      };
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  },

  // Logout
  logout: async (): Promise<void> => {
    try {
      await auth().signOut();
    } catch (error: any) {
      throw new Error(error.message || 'Logout failed');
    }
  },

  // Get current user
  getCurrentUser: async (): Promise<User | null> => {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) return null;

      const userDoc = await firestore()
        .collection('users')
        .doc(currentUser.uid)
        .get();

      if (!userDoc.exists) return null;

      return {
        id: currentUser.uid,
        ...(userDoc.data() as Omit<User, 'id'>),
      };
    } catch (error) {
      return null;
    }
  },

  // Reset password
  resetPassword: async (email: string): Promise<void> => {
    try {
      await auth().sendPasswordResetEmail(email);
    } catch (error: any) {
      throw new Error(error.message || 'Password reset failed');
    }
  },
};

