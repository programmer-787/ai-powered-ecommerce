import {
  collection,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  updateDoc,
} from "firebase/firestore";
import { getDbInstance } from "./index";
import type { Product, Review } from "@/types";

const PRODUCTS_COLLECTION = "products";
const REVIEWS_COLLECTION = "reviews";

function db() {
  return getDbInstance();
}

// Product Services
export async function getProducts(): Promise<Product[]> {
  const q = query(collection(db(), PRODUCTS_COLLECTION), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
}

export async function getProductById(id: string): Promise<Product | null> {
  const docRef = doc(db(), PRODUCTS_COLLECTION, id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Product;
  }
  return null;
}

export async function getProductsByCategory(category: string): Promise<Product[]> {
  const q = query(
    collection(db(), PRODUCTS_COLLECTION),
    where("category", "==", category),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
}

export async function getProductsByPriceRange(
  minPrice: number,
  maxPrice: number
): Promise<Product[]> {
  const q = query(
    collection(db(), PRODUCTS_COLLECTION),
    where("price", ">=", minPrice),
    where("price", "<=", maxPrice),
    orderBy("price", "asc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
}

export async function getFeaturedProducts(limitCount = 4): Promise<Product[]> {
  const q = query(
    collection(db(), PRODUCTS_COLLECTION),
    where("featured", "==", true),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
}

// Review Services
export async function getProductReviews(productId: string): Promise<Review[]> {
  const q = query(
    collection(db(), REVIEWS_COLLECTION),
    where("productId", "==", productId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Review[];
}

export async function addReview(review: Omit<Review, "id" | "createdAt" | "helpful">): Promise<string> {
  const docRef = await addDoc(collection(db(), REVIEWS_COLLECTION), {
    ...review,
    createdAt: new Date().toISOString(),
    helpful: 0,
  });
  return docRef.id;
}

export async function updateProductRating(productId: string): Promise<void> {
  const reviews = await getProductReviews(productId);
  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;
  
  const docRef = doc(db(), PRODUCTS_COLLECTION, productId);
  await updateDoc(docRef, {
    rating: Math.round(avgRating * 10) / 10,
    reviewCount: reviews.length,
  });
}
