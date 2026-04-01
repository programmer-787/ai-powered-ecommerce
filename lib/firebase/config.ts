// Firebase configuration
// Replace these values with your actual Firebase project credentials
// Get these from: Firebase Console > Project Settings > General > Your apps > SDK setup and configuration

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyAcFQNCVWkGAQpBbJ5-vRBVnHePU4DaSDg",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||"ma-interprise.firebaseapp.com" ,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||"ma-interprise",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "ma-interprise.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "209730663761",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:209730663761:web:f5bec07021119e532a0f70",
};
