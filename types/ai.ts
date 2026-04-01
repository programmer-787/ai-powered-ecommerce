export interface AIProductRecommendation {
  productId: string;
  reason: string;
  score: number;
}

export interface AIChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  suggestedProducts?: string[]; // product IDs
}

export interface AISearchQuery {
  originalQuery: string;
  parsedQuery: {
    keywords: string[];
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    features?: string[];
    intent: "browse" | "specific" | "comparison" | "gift";
  };
  suggestedFilters: {
    categories?: string[];
    priceRange?: { min: number; max: number };
    features?: string[];
  };
}

export interface UserBehaviorEvent {
  userId?: string;
  sessionId: string;
  type: "view" | "search" | "cart_add" | "cart_remove" | "purchase" | "wishlist";
  productId?: string;
  searchQuery?: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface UserProfile {
  userId?: string;
  sessionId: string;
  viewedCategories: Record<string, number>;
  viewedProducts: string[];
  searchHistory: string[];
  cartHistory: string[];
  purchaseHistory: string[];
  priceRange: { min: number; max: number };
  preferredBrands: string[];
  lastActive: string;
}
