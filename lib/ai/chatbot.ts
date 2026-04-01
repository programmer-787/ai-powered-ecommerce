import type { Product } from "@/types";
import type { AIChatMessage } from "@/types/ai";
import { parseSearchQuery } from "./engine";

const CATEGORY_RESPONSES: Record<string, string> = {
  audio: "For audio products, I'd suggest looking at our headphones and speakers. We have premium options with noise cancellation and long battery life.",
  wearables: "Our wearables collection includes smartwatches and fitness trackers. They offer health monitoring, notifications, and week-long battery life.",
  computers: "For computers, we have ultra-slim laptops perfect for professionals. They feature powerful processors and all-day battery.",
  accessories: "We offer a range of premium accessories including chargers, cases, and stands. All designed to complement your devices.",
};

export function generateChatResponse(
  message: string,
  products: Product[]
): { response: string; suggestedProducts: string[] } {
  const lowerMessage = message.toLowerCase();
  const parsedQuery = parseSearchQuery(message);
  const suggestedProducts: string[] = [];

  // Greeting detection
  if (/^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/.test(lowerMessage)) {
    return {
      response: "Hello! 👋 I'm your Lumina shopping assistant. I can help you find products, answer questions about items, or make recommendations based on your needs. What are you looking for today?",
      suggestedProducts: [],
    };
  }

  // Price-based queries
  if (parsedQuery.parsedQuery.maxPrice !== undefined || parsedQuery.parsedQuery.minPrice !== undefined) {
    const maxPrice = parsedQuery.parsedQuery.maxPrice || Infinity;
    const minPrice = parsedQuery.parsedQuery.minPrice || 0;
    const matchingProducts = products.filter(
      (p) => p.price >= minPrice && p.price <= maxPrice && p.inStock
    );
    
    if (matchingProducts.length > 0) {
      matchingProducts.slice(0, 3).forEach((p) => suggestedProducts.push(p.id));
      return {
        response: `I found ${matchingProducts.length} products in your price range (${minPrice > 0 ? `$${minPrice}` : 'under'} ${maxPrice < Infinity ? `$${maxPrice}` : 'and above'}). Here are some great options: ${matchingProducts.slice(0, 3).map((p) => p.name).join(", ")}. Would you like to see more details about any of these?`,
        suggestedProducts,
      };
    }
  }

  // Category-based queries
  if (parsedQuery.parsedQuery.category) {
    const category = parsedQuery.parsedQuery.category;
    const categoryProducts = products.filter(
      (p) => p.category.toLowerCase() === category.toLowerCase() && p.inStock
    );
    
    if (categoryProducts.length > 0) {
      categoryProducts.slice(0, 3).forEach((p) => suggestedProducts.push(p.id));
      const categoryInfo = CATEGORY_RESPONSES[category] || `We have great ${category} products available!`;
      return {
        response: `${categoryInfo} Top picks include: ${categoryProducts.slice(0, 3).map((p) => p.name).join(", ")}. ${categoryProducts.length > 3 ? `And ${categoryProducts.length - 3} more!` : ""}`,
        suggestedProducts,
      };
    }
  }

  // Feature-based queries
  if (parsedQuery.parsedQuery.features && parsedQuery.parsedQuery.features.length > 0) {
    const features = parsedQuery.parsedQuery.features;
    const matchingProducts = products.filter((p) => {
      const featuresText = (p.features || []).join(" ").toLowerCase();
      const description = p.description.toLowerCase();
      return features.some((f) => featuresText.includes(f) || description.includes(f));
    }).filter((p) => p.inStock);

    if (matchingProducts.length > 0) {
      matchingProducts.slice(0, 3).forEach((p) => suggestedProducts.push(p.id));
      return {
        response: `I found ${matchingProducts.length} products with ${features.join(", ")} features. Check out: ${matchingProducts.slice(0, 2).map((p) => p.name).join(" and ")}. ${matchingProducts.length > 2 ? `Plus ${matchingProducts.length - 2} more options!` : ""}`,
        suggestedProducts,
      };
    }
  }

  // Product-specific questions
  if (lowerMessage.includes("recommend") || lowerMessage.includes("suggest") || lowerMessage.includes("best")) {
    const topProducts = products
      .filter((p) => p.inStock)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);
    
    topProducts.forEach((p) => suggestedProducts.push(p.id));
    return {
      response: `Based on customer ratings, here are our top picks: ${topProducts.map((p) => `${p.name} (${p.rating}★)`).join(", ")}. All of these have excellent reviews!`,
      suggestedProducts,
    };
  }

  // Comparison queries
  if (lowerMessage.includes("vs") || lowerMessage.includes("compare") || lowerMessage.includes("versus")) {
    const topProducts = products
      .filter((p) => p.inStock)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 2);
    
    topProducts.forEach((p) => suggestedProducts.push(p.id));
    return {
      response: `Here's a comparison of our top products: ${topProducts.map((p) => `${p.name} - $${p.price}, ${p.rating}★ rating, ${p.features?.[0] || 'Premium quality'}`).join(" vs ")}. Both are excellent choices!`,
      suggestedProducts,
    };
  }

  // Gift suggestions
  if (lowerMessage.includes("gift") || lowerMessage.includes("present")) {
    const giftProducts = products
      .filter((p) => p.inStock && p.price < 200)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);
    
    giftProducts.forEach((p) => suggestedProducts.push(p.id));
    return {
      response: `Looking for a gift? Here are some popular choices: ${giftProducts.map((p) => `${p.name} ($${p.price})`).join(", ")}. These make great gifts and come beautifully packaged!`,
      suggestedProducts,
    };
  }

  // Shipping/delivery questions
  if (lowerMessage.includes("ship") || lowerMessage.includes("deliver") || lowerMessage.includes("shipping")) {
    return {
      response: "We offer free shipping on orders over $100! Standard delivery takes 3-5 business days. Express shipping (1-2 days) is available for an additional fee. All orders include tracking information.",
      suggestedProducts: [],
    };
  }

  // Return/refund questions
  if (lowerMessage.includes("return") || lowerMessage.includes("refund")) {
    return {
      response: "We offer a 30-day return policy for all products. Items must be in original condition with packaging. Refunds are processed within 5-7 business days after we receive the return. Need help with a specific return?",
      suggestedProducts: [],
    };
  }

  // Warranty questions
  if (lowerMessage.includes("warranty") || lowerMessage.includes("guarantee")) {
    return {
      response: "All our products come with a minimum 1-year manufacturer warranty. Premium products include extended 2-year coverage. We also offer optional extended warranty plans at checkout.",
      suggestedProducts: [],
    };
  }

  // Default: keyword search
  if (parsedQuery.parsedQuery.keywords.length > 0) {
    const keywords = parsedQuery.parsedQuery.keywords;
    const matchingProducts = products.filter((p) => {
      const searchText = `${p.name} ${p.description} ${p.category}`.toLowerCase();
      return keywords.some((kw) => searchText.includes(kw));
    }).filter((p) => p.inStock).slice(0, 3);

    if (matchingProducts.length > 0) {
      matchingProducts.forEach((p) => suggestedProducts.push(p.id));
      return {
        response: `I found some products matching your search: ${matchingProducts.map((p) => p.name).join(", ")}. ${matchingProducts.length > 0 ? `The ${matchingProducts[0].name} is highly rated!` : ""}`,
        suggestedProducts,
      };
    }
  }

  // Fallback response
  return {
    response: "I'd be happy to help you find the perfect product! You can ask me about specific products, categories, price ranges, or features. For example: 'Show me wireless headphones under $200' or 'What's the best laptop for work?'",
    suggestedProducts: [],
  };
}

export function formatChatHistory(messages: AIChatMessage[]): string {
  return messages
    .map((m) => `${m.role}: ${m.content}`)
    .join("\n");
}
