import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile as firebaseUpdateProfile,
  updatePassword as firebaseUpdatePassword,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  type User,
  type UserCredential,
} from "firebase/auth";
import { getAuthInstance } from "./index";
import { createUserProfile, getUserProfile, updateUserProfile, getAllUsers } from "./users";

const googleProvider = new GoogleAuthProvider();

export async function signUp(email: string, password: string, displayName: string): Promise<UserCredential> {
  const userCredential = await createUserWithEmailAndPassword(getAuthInstance(), email, password);

  // Update display name
  await firebaseUpdateProfile(userCredential.user, { displayName });

  // Check if this is the first user - make them admin
  const allUsers = await getAllUsers();
  const isAdmin = allUsers.length === 0; // First user becomes admin

  // Create user profile in Firestore
  await createUserProfile(userCredential.user.uid, {
    email,
    displayName,
    photoURL: null,
    role: isAdmin ? "admin" : "customer",
  });

  return userCredential;
}

export async function signIn(email: string, password: string): Promise<UserCredential> {
  return signInWithEmailAndPassword(getAuthInstance(), email, password);
}

export async function signInWithGoogle(): Promise<UserCredential> {
  const userCredential = await signInWithPopup(getAuthInstance(), googleProvider);

  // Check if user profile exists, if not create one
  const profile = await getUserProfile(userCredential.user.uid);
  if (!profile) {
    // Check if this is the first user - make them admin
    const allUsers = await getAllUsers();
    const isAdmin = allUsers.length === 0;

    await createUserProfile(userCredential.user.uid, {
      email: userCredential.user.email || "",
      displayName: userCredential.user.displayName || "",
      photoURL: userCredential.user.photoURL,
      role: isAdmin ? "admin" : "customer",
    });
  }

  return userCredential;
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(getAuthInstance());
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(getAuthInstance(), email);
}

export async function updatePassword(newPassword: string): Promise<void> {
  const user = getAuthInstance().currentUser;
  if (!user) throw new Error("No user logged in");
  
  // Note: For security, you should re-authenticate before changing password
  // This is a simplified version
  await firebaseUpdatePassword(user, newPassword);
}

export async function updateDisplayName(displayName: string): Promise<void> {
  const user = getAuthInstance().currentUser;
  if (!user) throw new Error("No user logged in");
  
  await firebaseUpdateProfile(user, { displayName });
  await updateUserProfile(user.uid, { displayName });
}

export function onAuthChange(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(getAuthInstance(), callback);
}

export function getCurrentUser(): User | null {
  return getAuthInstance().currentUser;
}
