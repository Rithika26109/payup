import type { User as FirebaseUser, ApplicationVerifier, ConfirmationResult } from 'firebase/auth';
import {
  signInWithCredential,
  GoogleAuthProvider,
  PhoneAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
} from 'firebase/auth';
import { auth } from './config';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'firebase_refresh_token';

/**
 * Sign in with Google credential from @react-native-google-signin
 * Call GoogleSignin.signIn() first, then pass the idToken here.
 */
export async function signInWithGoogle(idToken: string): Promise<FirebaseUser> {
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);

  // Store refresh token securely
  if (result.user.refreshToken) {
    await SecureStore.setItemAsync(TOKEN_KEY, result.user.refreshToken);
  }

  return result.user;
}

/**
 * Send OTP to phone number. Returns a ConfirmationResult to verify later.
 * Phone number must include country code (e.g., "+919876543210").
 */
export async function sendOtp(
  phoneNumber: string,
  appVerifier: ApplicationVerifier,
): Promise<ConfirmationResult> {
  const provider = new PhoneAuthProvider(auth);
  const verificationId = await provider.verifyPhoneNumber(phoneNumber, appVerifier);

  // Return a ConfirmationResult-like object
  return {
    verificationId,
    confirm: async (code: string) => {
      const credential = PhoneAuthProvider.credential(verificationId, code);
      const result = await signInWithCredential(auth, credential);

      if (result.user.refreshToken) {
        await SecureStore.setItemAsync(TOKEN_KEY, result.user.refreshToken);
      }

      return result;
    },
  };
}

/**
 * Verify OTP code against a verificationId
 */
export async function verifyOtp(verificationId: string, code: string): Promise<FirebaseUser> {
  const credential = PhoneAuthProvider.credential(verificationId, code);
  const result = await signInWithCredential(auth, credential);

  if (result.user.refreshToken) {
    await SecureStore.setItemAsync(TOKEN_KEY, result.user.refreshToken);
  }

  return result.user;
}

/**
 * Sign out and clear stored tokens
 */
export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

/**
 * Subscribe to auth state changes
 */
export function onAuthStateChanged(callback: (user: FirebaseUser | null) => void): () => void {
  return firebaseOnAuthStateChanged(auth, callback);
}

/**
 * Get the current Firebase user (synchronous snapshot)
 */
export function getCurrentUser(): FirebaseUser | null {
  return auth.currentUser;
}
