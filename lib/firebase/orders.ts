import {
  collection,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  orderBy,
  addDoc,
  updateDoc,
} from "firebase/firestore";
import { getDbInstance } from "./index";
import type { Order } from "@/types";

const ORDERS_COLLECTION = "orders";

function db() {
  return getDbInstance();
}

export async function createOrder(order: Omit<Order, "id" | "createdAt" | "updatedAt">): Promise<string> {
  const now = new Date().toISOString();
  const docRef = await addDoc(collection(db(), ORDERS_COLLECTION), {
    ...order,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  });
  return docRef.id;
}

export async function getOrderById(id: string): Promise<Order | null> {
  const docRef = doc(db(), ORDERS_COLLECTION, id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Order;
  }
  return null;
}

export async function getOrdersByUser(userId: string): Promise<Order[]> {
  const q = query(
    collection(db(), ORDERS_COLLECTION),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Order[];
}

export async function updateOrderStatus(orderId: string, status: Order["status"]): Promise<void> {
  const docRef = doc(db(), ORDERS_COLLECTION, orderId);
  await updateDoc(docRef, {
    status,
    updatedAt: new Date().toISOString(),
  });
}
