import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '@/config/firebase';
import { Storage } from '@/utils/storage';

export interface AuthError {
  code: string;
  message: string;
}

export const AuthService = {
  // Register new user
  register: async (email: string, password: string): Promise<User> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;
      
      // Save to MMKV
      const token = await user.getIdToken();
      Storage.saveUserData(token, user.email || '', user.uid);
      
      return user;
    } catch (error: any) {
      throw {
        code: error.code,
        message: error.message,
      } as AuthError;
    }
  },

  // Login user
  login: async (email: string, password: string): Promise<User> => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;
      
      // Save to MMKV
      if (user) {
        const token = await user.getIdToken();
        Storage.saveUserData(token, user.email || '', user.uid);
      }
      
      return user;
    } catch (error: any) {
      throw {
        code: error.code,
        message: error.message,
      } as AuthError;
    }
  },

  // Logout user
  logout: async (): Promise<void> => {
    try {
      await signOut(auth);
      Storage.clearUserData();
    } catch (error: any) {
      throw {
        code: error.code,
        message: error.message,
      } as AuthError;
    }
  },

  // Get current user
  getCurrentUser: (): User | null => {
    return auth.currentUser;
  },

  // Check if user is logged in from storage
  isLoggedInFromStorage: (): boolean => {
    return Storage.isLoggedIn();
  },

  // Get user data from storage
  getUserDataFromStorage: () => {
    return Storage.getUserData();
  },

  // Listen to auth state changes
  onAuthStateChanged: (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
  },

  // Refresh token
  refreshToken: async (): Promise<string> => {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('No user logged in');
    }
    const token = await user.getIdToken(true);
    Storage.setUserToken(token);
    return token;
  },
};

