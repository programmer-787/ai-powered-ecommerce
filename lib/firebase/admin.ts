import type { Product, Order, UserProfile } from "@/types";

const PRODUCTS_COLLECTION = "products";
const ORDERS_COLLECTION = "orders";
const USERS_COLLECTION = "users";

// Lazy initialization - only create instances on client side
let _db: ReturnType<typeof import("firebase/firestore").getFirestore> | null = null;

async function getDb() {
  if (typeof window === "undefined") {
    throw new Error("Firebase operations are only available on the client side");
  }
  
  if (!_db) {
    const { getApps, getApp, initializeApp } = await import("firebase/app");
    const { getFirestore } = await import("firebase/firestore");
    const { firebaseConfig } = await import("./config");
    
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    _db = getFirestore(app);
  }
  
  return _db;
}

// Product Management
export async function createProduct(product: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<string> {
  const db = await getDb();
  const { collection, addDoc } = await import("firebase/firestore");
  
  const now = new Date().toISOString();
  const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
    ...product,
    createdAt: now,
    updatedAt: now,
  });
  return docRef.id;
}

export async function updateProduct(id: string, data: Partial<Product>): Promise<void> {
  const db = await getDb();
  const { doc, updateDoc } = await import("firebase/firestore");
  
  const docRef = doc(db, PRODUCTS_COLLECTION, id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteProduct(id: string): Promise<void> {
  const db = await getDb();
  const { doc, deleteDoc } = await import("firebase/firestore");
  
  await deleteDoc(doc(db, PRODUCTS_COLLECTION, id));
}

export async function getAllProducts(): Promise<Product[]> {
  const db = await getDb();
  const { collection, query, orderBy, getDocs } = await import("firebase/firestore");
  
  const q = query(collection(db, PRODUCTS_COLLECTION), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
}

// Order Management (Admin)
export async function getAllOrders(): Promise<Order[]> {
  const db = await getDb();
  const { collection, query, orderBy, getDocs } = await import("firebase/firestore");
  
  const q = query(collection(db, ORDERS_COLLECTION), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Order[];
}

export async function updateOrderStatus(orderId: string, status: Order["status"]): Promise<void> {
  const db = await getDb();
  const { doc, updateDoc } = await import("firebase/firestore");
  
  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  await updateDoc(docRef, {
    status,
    updatedAt: new Date().toISOString(),
  });
}

// User Management (Admin)
export async function getAllUsers(): Promise<UserProfile[]> {
  const db = await getDb();
  const { collection, getDocs } = await import("firebase/firestore");
  
  const snapshot = await getDocs(collection(db, USERS_COLLECTION));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as UserProfile[];
}

export async function updateUserRole(userId: string, role: "customer" | "admin"): Promise<void> {
  const db = await getDb();
  const { doc, updateDoc } = await import("firebase/firestore");
  
  const docRef = doc(db, USERS_COLLECTION, userId);
  await updateDoc(docRef, {
    role,
    updatedAt: new Date().toISOString(),
  });
}

export async function getUserStats() {
  const db = await getDb();
  const { collection, getDocs } = await import("firebase/firestore");
  
  const usersSnapshot = await getDocs(collection(db, USERS_COLLECTION));
  const ordersSnapshot = await getDocs(collection(db, ORDERS_COLLECTION));
  const productsSnapshot = await getDocs(collection(db, PRODUCTS_COLLECTION));

  const totalUsers = usersSnapshot.size;
  const totalOrders = ordersSnapshot.size;
  const totalProducts = productsSnapshot.size;

  const orders = ordersSnapshot.docs.map((doc) => doc.data()) as Order[];
  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

  return {
    totalUsers,
    totalOrders,
    totalProducts,
    totalRevenue,
  };
}

// Analytics
export async function getDashboardAnalytics() {
  const db = await getDb();
  const { collection, getDocs } = await import("firebase/firestore");
  
  const ordersSnapshot = await getDocs(collection(db, ORDERS_COLLECTION));
  const orders = ordersSnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Order[];

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

  const todayOrders = orders.filter((o) => new Date(o.createdAt) >= today);
  const weekOrders = orders.filter((o) => new Date(o.createdAt) >= weekAgo);
  const monthOrders = orders.filter((o) => new Date(o.createdAt) >= monthAgo);

  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const weekRevenue = weekOrders.reduce((sum, o) => sum + o.total, 0);
  const monthRevenue = monthOrders.reduce((sum, o) => sum + o.total, 0);

  // Orders by status
  const ordersByStatus = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Recent orders (last 10)
  const recentOrders = orders.slice(0, 10);

  // Sales by category (from order items)
  const salesByCategory: Record<string, number> = {};
  orders.forEach((order) => {
    order.items.forEach((item) => {
      const key = item.name.split(" ")[0];
      salesByCategory[key] = (salesByCategory[key] ?? 0) + item.price * item.quantity;
    });
  });

  return {
    today: {
      orders: todayOrders.length,
      revenue: todayRevenue,
    },
    week: {
      orders: weekOrders.length,
      revenue: weekRevenue,
    },
    month: {
      orders: monthOrders.length,
      revenue: monthRevenue,
    },
    ordersByStatus,
    recentOrders,
    salesByCategory,
    totalOrders: orders.length,
    totalRevenue: orders.reduce((sum, o) => sum + o.total, 0),
  };
}
