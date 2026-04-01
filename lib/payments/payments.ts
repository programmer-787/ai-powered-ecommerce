import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit as limitQuery,
} from "firebase/firestore";
import { getDbInstance } from "@/lib/firebase";
import type { PaymentRecord } from "@/lib/payments/easypaisa/config";

const PAYMENTS_COLLECTION = "payments";

function db() {
  return getDbInstance();
}

export async function createPaymentRecord(payment: Omit<PaymentRecord, "id" | "createdAt" | "updatedAt">): Promise<string> {
  const now = new Date().toISOString();
  const docRef = await addDoc(collection(db(), PAYMENTS_COLLECTION), {
    ...payment,
    createdAt: now,
    updatedAt: now,
  });
  return docRef.id;
}

export async function getPaymentRecord(id: string): Promise<PaymentRecord | null> {
  const docRef = doc(db(), PAYMENTS_COLLECTION, id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as PaymentRecord;
  }
  return null;
}

export async function getPaymentByReference(referenceNumber: string): Promise<PaymentRecord | null> {
  const q = query(collection(db(), PAYMENTS_COLLECTION), where("referenceNumber", "==", referenceNumber));
  const snapshot = await getDocs(q);
  if (!snapshot.empty) {
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() } as PaymentRecord;
  }
  return null;
}

export async function getPaymentsByOrder(orderId: string): Promise<PaymentRecord[]> {
  const q = query(
    collection(db(), PAYMENTS_COLLECTION),
    where("orderId", "==", orderId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as PaymentRecord[];
}

export async function getPaymentsByUser(userId: string): Promise<PaymentRecord[]> {
  const q = query(
    collection(db(), PAYMENTS_COLLECTION),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as PaymentRecord[];
}

export async function updatePaymentStatus(
  id: string,
  status: PaymentRecord["status"],
  additionalData?: Partial<PaymentRecord>
): Promise<void> {
  const docRef = doc(db(), PAYMENTS_COLLECTION, id);
  const updateData: Record<string, unknown> = {
    status,
    updatedAt: new Date().toISOString(),
  };

  if (status === "completed") {
    updateData.completedAt = new Date().toISOString();
  }

  if (additionalData) {
    Object.assign(updateData, additionalData);
  }

  await updateDoc(docRef, updateData);
}

export async function getRecentPayments(limit: number = 10): Promise<PaymentRecord[]> {
  const q = query(
    collection(db(), PAYMENTS_COLLECTION),
    orderBy("createdAt", "desc"),
    limitQuery(limit)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as PaymentRecord[];
}

export async function getPaymentStats(): Promise<{
  totalPayments: number;
  completedPayments: number;
  failedPayments: number;
  pendingPayments: number;
  totalRevenue: number;
}> {
  const snapshot = await getDocs(collection(db(), PAYMENTS_COLLECTION));
  const payments = snapshot.docs.map((doc) => doc.data()) as PaymentRecord[];

  return {
    totalPayments: payments.length,
    completedPayments: payments.filter((p) => p.status === "completed").length,
    failedPayments: payments.filter((p) => p.status === "failed").length,
    pendingPayments: payments.filter((p) => p.status === "pending" || p.status === "processing").length,
    totalRevenue: payments
      .filter((p) => p.status === "completed")
      .reduce((sum, p) => sum + p.amount, 0),
  };
}
