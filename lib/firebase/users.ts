import {
  collection,
  getDoc,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  query,
  where,
  addDoc,
} from "firebase/firestore";
import { getDbInstance } from "./index";
import type { UserProfile, UserAddress, Order } from "@/types";

const USERS_COLLECTION = "users";
const ADDRESSES_COLLECTION = "addresses";

function db() {
  return getDbInstance();
}

export interface CreateUserProfileData {
  email: string;
  displayName: string;
  photoURL: string | null;
  role: "customer" | "admin";
}

export interface UpdateUserProfileData {
  displayName?: string;
  photoURL?: string | null;
  phone?: string;
}

export async function createUserProfile(
  userId: string,
  data: CreateUserProfileData
): Promise<void> {
  const now = new Date().toISOString();
  await setDoc(doc(db(), USERS_COLLECTION, userId), {
    ...data,
    createdAt: now,
    updatedAt: now,
  });
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const docSnap = await getDoc(doc(db(), USERS_COLLECTION, userId));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as UserProfile;
  }
  return null;
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const snapshot = await getDocs(collection(db(), USERS_COLLECTION));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as UserProfile[];
}

export async function updateUserProfile(
  userId: string,
  data: UpdateUserProfileData
): Promise<void> {
  const docRef = doc(db(), USERS_COLLECTION, userId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

// Address Management
export async function addUserAddress(
  userId: string,
  address: Omit<UserAddress, "id" | "isDefault">
): Promise<string> {
  const addressesRef = collection(db(), USERS_COLLECTION, userId, ADDRESSES_COLLECTION);
  
  // Check if this is the first address
  const snapshot = await getDocs(addressesRef);
  const isDefault = snapshot.empty;
  
  const docRef = await addDoc(addressesRef, {
    ...address,
    isDefault,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
}

export async function getUserAddresses(userId: string): Promise<UserAddress[]> {
  const addressesRef = collection(db(), USERS_COLLECTION, userId, ADDRESSES_COLLECTION);
  const snapshot = await getDocs(addressesRef);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as UserAddress[];
}

export async function updateUserAddress(
  userId: string,
  addressId: string,
  data: Partial<UserAddress>
): Promise<void> {
  const docRef = doc(db(), USERS_COLLECTION, userId, ADDRESSES_COLLECTION, addressId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteUserAddress(userId: string, addressId: string): Promise<void> {
  const docRef = doc(db(), USERS_COLLECTION, userId, ADDRESSES_COLLECTION, addressId);
  await updateDoc(docRef, {
    deletedAt: new Date().toISOString(),
  });
}

export async function setDefaultAddress(userId: string, addressId: string): Promise<void> {
  const addressesRef = collection(db(), USERS_COLLECTION, userId, ADDRESSES_COLLECTION);
  const snapshot = await getDocs(addressesRef);
  
  // Remove default from all addresses
  const batchPromises = snapshot.docs.map((doc) =>
    updateDoc(doc.ref, { isDefault: false })
  );
  await Promise.all(batchPromises);
  
  // Set new default
  await updateDoc(doc(addressesRef, addressId), { isDefault: true });
}

// Order History for User
export async function getUserOrders(userId: string): Promise<Order[]> {
  const ordersRef = collection(db(), "orders");
  const q = query(ordersRef, where("userId", "==", userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Order[];
}
