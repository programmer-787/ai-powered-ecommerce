import type { Product } from "@/types";
import type { AISearchQuery, AIProductRecommendation, UserBehaviorEvent, UserProfile } from "@/types/ai";

// Price category keywords
const PRICE_KEYWORDS: Record<string, number> = {
  cheap: 100,
  affordable: 150,
  budget: 200,
  moderate: 500,
  premium: 1000,
  expensive: 1500,
  luxury: 2000,
};

// Category mappings
const CATEGORY_MAPPINGS: Record<string, string[]> = {
  audio: ["headphones", "earbuds", "speaker", "audio", "sound", "music", "listening"],
  wearables: ["watch", "wearable", "fitness", "tracker", "smartwatch", "band"],
  computers: ["laptop", "computer", "pc", "macbook", "notebook", "desktop"],
  accessories: ["charger", "cable", "case", "stand", "mount", "adapter", "keyboard", "mouse"],
  phones: ["phone", "smartphone", "mobile", "iphone", "android"],
  gaming: ["gaming", "console", "controller", "game", "playstation", "xbox", "nintendo"],
  camera: ["camera", "photo", "photography", "lens", "dslr", "mirrorless"],
  tv: ["tv", "television", "display", "monitor", "screen"],
};

// Feature keywords
const FEATURE_KEYWORDS: Record<string, string[]> = {
  wireless: ["wireless", "bluetooth", "wifi", "cordless"],
  waterproof: ["waterproof", "water-resistant", "water resistant", "ip67", "ip68"],
  "noise cancelling": ["noise cancelling", "noise cancellation", "anc", "noise reduction"],
  "fast charging": ["fast charging", "quick charge", "rapid charge"],
  "long battery": ["long battery", "all day battery", "extended battery"],
  portable: ["portable", "compact", "lightweight", "small", "mini"],
  premium: ["premium", "luxury", "high-end", "professional"],
};

export function parseSearchQuery(query: string): AISearchQuery {
  const normalizedQuery = query.toLowerCase().trim();
  const words = normalizedQuery.split(/\s+/);
  
  const result: AISearchQuery = {
    originalQuery: query,
    parsedQuery: {
      keywords: [],
      intent: "browse",
    },
    suggestedFilters: {},
  };

  // Extract price information
  const priceMatch = normalizedQuery.match(/\$?(\d+(?:,\d{3})*(?:\.\d{2})?)/);
  if (priceMatch) {
    const price = parseFloat(priceMatch[1].replace(/,/g, ""));
    
    // Check for price modifiers
    if (normalizedQuery.includes("under") || normalizedQuery.includes("below") || normalizedQuery.includes("less than")) {
      result.parsedQuery.maxPrice = price;
    } else if (normalizedQuery.includes("over") || normalizedQuery.includes("above") || normalizedQuery.includes("more than")) {
      result.parsedQuery.minPrice = price;
    } else if (normalizedQuery.includes("around") || normalizedQuery.includes("approximately")) {
      result.parsedQuery.minPrice = price * 0.8;
      result.parsedQuery.maxPrice = price * 1.2;
    }
  }

  // Check for price category keywords
  for (const [keyword, maxPrice] of Object.entries(PRICE_KEYWORDS)) {
    if (normalizedQuery.includes(keyword)) {
      if (!result.parsedQuery.maxPrice) {
        result.parsedQuery.maxPrice = maxPrice;
      }
      break;
    }
  }

  // Extract category
  for (const [category, keywords] of Object.entries(CATEGORY_MAPPINGS)) {
    if (keywords.some((kw) => normalizedQuery.includes(kw))) {
      result.parsedQuery.category = category;
      result.suggestedFilters.categories = [category];
      break;
    }
  }

  // Extract features
  const foundFeatures: string[] = [];
  for (const [feature, keywords] of Object.entries(FEATURE_KEYWORDS)) {
    if (keywords.some((kw) => normalizedQuery.includes(kw))) {
      foundFeatures.push(feature);
    }
  }
  if (foundFeatures.length > 0) {
    result.parsedQuery.features = foundFeatures;
    result.suggestedFilters.features = foundFeatures;
  }

  // Determine intent
  if (normalizedQuery.includes("best") || normalizedQuery.includes("top") || normalizedQuery.includes("recommend")) {
    result.parsedQuery.intent = "browse";
  } else if (normalizedQuery.includes("vs") || normalizedQuery.includes("compare") || normalizedQuery.includes("versus")) {
    result.parsedQuery.intent = "comparison";
  } else if (normalizedQuery.includes("gift") || normalizedQuery.includes("present") || normalizedQuery.includes("for my") || normalizedQuery.includes("for him") || normalizedQuery.includes("for her")) {
    result.parsedQuery.intent = "gift";
  } else if (result.parsedQuery.category || foundFeatures.length > 0) {
    result.parsedQuery.intent = "specific";
  }

  // Extract remaining keywords
  const stopWords = ["the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by", "under", "over", "above", "below", "around", "best", "top", "good", "great", "cheap", "affordable", "budget", "premium", "expensive", "luxury", "moderate"];
  result.parsedQuery.keywords = words.filter(
    (word) => !stopWords.includes(word) && !/^\$?\d+$/.test(word.replace(/,/g, ""))
  );

  // Set price range filter if we have min/max
  if (result.parsedQuery.minPrice !== undefined || result.parsedQuery.maxPrice !== undefined) {
    result.suggestedFilters.priceRange = {
      min: result.parsedQuery.minPrice || 0,
      max: result.parsedQuery.maxPrice || 10000,
    };
  }

  return result;
}

export function generateRecommendations(
  products: Product[],
  userProfile: UserProfile,
  limit: number = 4
): AIProductRecommendation[] {
  const scores: Map<string, { score: number; reasons: string[] }> = new Map();

  // Score based on viewed categories
  for (const [category, viewCount] of Object.entries(userProfile.viewedCategories)) {
    const categoryProducts = products.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    categoryProducts.forEach((product) => {
      const current = scores.get(product.id) || { score: 0, reasons: [] };
      current.score += viewCount * 2;
      current.reasons.push(`Based on your interest in ${category}`);
      scores.set(product.id, current);
    });
  }

  // Score based on viewed products (similar items)
  userProfile.viewedProducts.forEach((viewedId) => {
    const viewedProduct = products.find((p) => p.id === viewedId);
    if (viewedProduct) {
      const similarProducts = products.filter(
        (p) => p.category === viewedProduct.category && p.id !== viewedId
      );
      similarProducts.forEach((product) => {
        const current = scores.get(product.id) || { score: 0, reasons: [] };
        current.score += 3;
        current.reasons.push(`Similar to products you viewed`);
        scores.set(product.id, current);
      });
    }
  });

  // Score based on price preference
  const avgViewedPrice = userProfile.priceRange.max > 0 
    ? (userProfile.priceRange.min + userProfile.priceRange.max) / 2 
    : 500;
  products.forEach((product) => {
    const priceDiff = Math.abs(product.price - avgViewedPrice);
    const priceScore = Math.max(0, 5 - priceDiff / 200);
    const current = scores.get(product.id) || { score: 0, reasons: [] };
    current.score += priceScore;
    if (!current.reasons.some((r) => r.includes("price"))) {
      current.reasons.push(`Matches your price range`);
    }
    scores.set(product.id, current);
  });

  // Score based on rating (quality boost)
  products.forEach((product) => {
    const current = scores.get(product.id) || { score: 0, reasons: [] };
    current.score += product.rating;
    scores.set(product.id, current);
  });

  // Convert to recommendations
  const recommendations: AIProductRecommendation[] = [];
  scores.forEach((data, productId) => {
    const product = products.find((p) => p.id === productId);
    if (product && product.inStock) {
      recommendations.push({
        productId,
        reason: data.reasons[0] || "Recommended for you",
        score: data.score,
      });
    }
  });

  // Sort by score and return top results
  return recommendations
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((rec) => ({
      ...rec,
      reason: rec.reason,
    }));
}

export function trackBehavior(event: UserBehaviorEvent): void {
  if (typeof window === "undefined") return;

  try {
    const storageKey = "lumina_behavior_events";
    const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
    existing.push(event);
    localStorage.setItem(storageKey, JSON.stringify(existing.slice(-100))); // Keep last 100 events
  } catch (error) {
    console.error("Failed to track behavior:", error);
  }
}

export function getUserProfile(sessionId: string): UserProfile {
  if (typeof window === "undefined") {
    return createEmptyProfile(sessionId);
  }

  try {
    const storageKey = `lumina_user_profile_${sessionId}`;
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Failed to get user profile:", error);
  }

  return createEmptyProfile(sessionId);
}

export function updateUserProfile(sessionId: string, updates: Partial<UserProfile>): void {
  if (typeof window === "undefined") return;

  try {
    const current = getUserProfile(sessionId);
    const updated = { ...current, ...updates, lastActive: new Date().toISOString() };
    localStorage.setItem(`lumina_user_profile_${sessionId}`, JSON.stringify(updated));
  } catch (error) {
    console.error("Failed to update user profile:", error);
  }
}

function createEmptyProfile(sessionId: string): UserProfile {
  return {
    sessionId,
    viewedCategories: {},
    viewedProducts: [],
    searchHistory: [],
    cartHistory: [],
    purchaseHistory: [],
    priceRange: { min: 0, max: 2000 },
    preferredBrands: [],
    lastActive: new Date().toISOString(),
  };
}

export function generateSessionId(): string {
  if (typeof window === "undefined") return "server-session";
  
  let sessionId = sessionStorage.getItem("lumina_session_id");
  if (!sessionId) {
    sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    sessionStorage.setItem("lumina_session_id", sessionId);
  }
  return sessionId;
}
