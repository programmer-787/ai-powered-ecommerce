// Easypaisa API Configuration
// Get these credentials from Easypaisa Developer Portal
export const easypaisaConfig = {
  // Sandbox credentials (for testing)
  sandbox: {
    baseUrl: process.env.EASYPAISA_SANDBOX_URL || "https://apitest.easypaisa.com.my/",
    clientId: process.env.EASYPAISA_SANDBOX_CLIENT_ID || "",
    clientSecret: process.env.EASYPAISA_SANDBOX_CLIENT_SECRET || "",
    storeId: process.env.EASYPAISA_SANDBOX_STORE_ID || "",
  },
  // Production credentials
  production: {
    baseUrl: process.env.EASYPAISA_PRODUCTION_URL || "https://api.easypaisa.com.my/",
    clientId: process.env.EASYPAISA_PRODUCTION_CLIENT_ID || "",
    clientSecret: process.env.EASYPAISA_PRODUCTION_CLIENT_SECRET || "",
    storeId: process.env.EASYPAISA_PRODUCTION_STORE_ID || "",
  },
};

export type EasypaisaEnvironment = "sandbox" | "production";

export interface EasypaisaTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

export interface EasypaisaPaymentRequest {
  amount: string;
  currency: string;
  productId: string;
  productTitle: string;
  returnUrl: string;
  webhookUrl: string;
  referenceNumber: string;
  storeId: string;
  additionalInfo?: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    country?: string;
  };
}

export interface EasypaisaPaymentResponse {
  status: string;
  statusMessage: string;
  data?: {
    checkoutUrl: string;
    referenceNumber: string;
    transactionId?: string;
  };
}

export interface EasypaisaWebhookPayload {
  transactionId: string;
  referenceNumber: string;
  status: "SUCCESS" | "FAILED" | "PENDING";
  amount: string;
  currency: string;
  timestamp: string;
  signature: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  userId?: string;
  method: "easypaisa" | "card" | "paypal" | "apple_pay";
  amount: number;
  currency: string;
  status: "pending" | "processing" | "completed" | "failed" | "refunded";
  transactionId?: string;
  referenceNumber: string;
  easypaisaData?: {
    checkoutUrl?: string;
    statusMessage?: string;
  };
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}
