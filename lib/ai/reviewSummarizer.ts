/**
 * AI Review Summarizer
 * Analyzes product reviews and generates intelligent summaries
 */

import type { Review } from "@/types";

export interface ReviewSummary {
  overallSentiment: "positive" | "neutral" | "negative" | "mixed";
  sentimentScore: number; // 0-100
  totalReviews: number;
  averageRating: number;
  summary: string;
  pros: string[];
  cons: string[];
  keyThemes: ThemeAnalysis[];
  recommendationRate: number;
  verifiedPurchaseRate: number;
  sentimentDistribution: {
    positive: number;
    neutral: number;
    negative: number;
  };
  ratingDistribution: Record<number, number>;
}

export interface ThemeAnalysis {
  theme: string;
  sentiment: "positive" | "neutral" | "negative";
  mentionCount: number;
  sampleQuotes: string[];
}

// Sentiment keywords
const POSITIVE_KEYWORDS = [
  "excellent", "amazing", "fantastic", "great", "love", "perfect", "awesome",
  "wonderful", "outstanding", "superb", "brilliant", "best", "happy", "satisfied",
  "recommend", "impressed", "quality", "worth", "premium", "durable", "reliable",
  "fast", "easy", "comfortable", "beautiful", "stylish", "sleek", "modern",
  "value", "affordable", "battery life", "sound quality", "build quality",
];

const NEGATIVE_KEYWORDS = [
  "terrible", "awful", "horrible", "bad", "hate", "worst", "disappointed",
  "waste", "broken", "defective", "cheap", "poor", "issue", "problem",
  "doesn't work", "doesn't", "didn't work", "failed", "return", "refund",
  "overpriced", "expensive", "slow", "uncomfortable", "ugly", "flimsy",
  "noise", "connectivity", "battery drain", "overheating", "lag",
];

// Feature/theme patterns
const THEME_PATTERNS: Record<string, string[]> = {
  "Build Quality": ["build", "construction", "material", "sturdy", "solid", "plastic", "metal", "premium", "cheap feel"],
  "Sound Quality": ["sound", "audio", "bass", "treble", "clear", "crisp", "loud", "volume", "noise"],
  "Battery Life": ["battery", "charge", "charging", "hours", "last", "power", "drain"],
  "Comfort": ["comfortable", "fit", "wear", "lightweight", "heavy", "ear", "head", "cushion"],
  "Value": ["value", "price", "worth", "money", "affordable", "expensive", "cheap", "cost"],
  "Design": ["design", "look", "style", "appearance", "beautiful", "sleek", "ugly", "aesthetic"],
  "Durability": ["durable", "lasting", "break", "broke", "sturdy", "fragile", "long-term"],
  "Ease of Use": ["easy", "simple", "intuitive", "complicated", "confusing", "user-friendly"],
  "Connectivity": ["bluetooth", "connection", "connect", "pairing", "wireless", "wifi", "drop"],
  "Shipping": ["shipping", "delivery", "arrived", "package", "fast", "slow", "damaged"],
};

export function summarizeReviews(reviews: Review[]): ReviewSummary {
  if (reviews.length === 0) {
    return getEmptySummary();
  }

  const totalReviews = reviews.length;

  // Calculate rating distribution
  const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach((review) => {
    const rating = Math.min(5, Math.max(1, review.rating));
    ratingDistribution[rating]++;
  });

  // Calculate average rating
  const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews;

  // Analyze sentiment for each review
  const sentimentResults = reviews.map((review) => analyzeReviewSentiment(review));
  
  // Calculate sentiment distribution
  const positiveCount = sentimentResults.filter((r) => r.sentiment === "positive").length;
  const neutralCount = sentimentResults.filter((r) => r.sentiment === "neutral").length;
  const negativeCount = sentimentResults.filter((r) => r.sentiment === "negative").length;

  const sentimentDistribution = {
    positive: (positiveCount / totalReviews) * 100,
    neutral: (neutralCount / totalReviews) * 100,
    negative: (negativeCount / totalReviews) * 100,
  };

  // Calculate overall sentiment
  const sentimentScore = calculateSentimentScore(sentimentResults);
  const overallSentiment = determineOverallSentiment(sentimentScore, sentimentDistribution);

  // Extract pros and cons
  const { pros, cons } = extractProsAndCons(reviews, sentimentResults);

  // Analyze key themes
  const keyThemes = analyzeThemes(reviews);

  // Calculate recommendation rate (4-5 star reviews)
  const recommendationRate = ((ratingDistribution[5] + ratingDistribution[4]) / totalReviews) * 100;

  // Calculate verified purchase rate
  const verifiedPurchaseRate = (reviews.filter((r) => r.verified).length / totalReviews) * 100;

  // Generate summary text
  const summary = generateSummaryText({
    overallSentiment,
    sentimentScore,
    averageRating,
    totalReviews,
    pros,
    cons,
    keyThemes,
    recommendationRate,
  });

  return {
    overallSentiment,
    sentimentScore,
    totalReviews,
    averageRating,
    summary,
    pros,
    cons,
    keyThemes,
    recommendationRate,
    verifiedPurchaseRate,
    sentimentDistribution,
    ratingDistribution,
  };
}

function getEmptySummary(): ReviewSummary {
  return {
    overallSentiment: "neutral",
    sentimentScore: 50,
    totalReviews: 0,
    averageRating: 0,
    summary: "No reviews available yet.",
    pros: [],
    cons: [],
    keyThemes: [],
    recommendationRate: 0,
    verifiedPurchaseRate: 0,
    sentimentDistribution: { positive: 0, neutral: 0, negative: 0 },
    ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  };
}

interface ReviewSentiment {
  review: Review;
  sentiment: "positive" | "neutral" | "negative";
  score: number;
  positiveWords: string[];
  negativeWords: string[];
}

function analyzeReviewSentiment(review: Review): ReviewSentiment {
  const text = `${review.title} ${review.comment}`.toLowerCase();
  const words = text.split(/\W+/);

  const positiveWords: string[] = [];
  const negativeWords: string[] = [];

  words.forEach((word) => {
    if (POSITIVE_KEYWORDS.some((kw) => kw.includes(word) || word.includes(kw))) {
      positiveWords.push(word);
    }
    if (NEGATIVE_KEYWORDS.some((kw) => kw.includes(word) || word.includes(kw))) {
      negativeWords.push(word);
    }
  });

  // Calculate sentiment score
  const positiveScore = positiveWords.length;
  const negativeScore = negativeWords.length * 1.5; // Weight negative words more heavily
  
  // Factor in star rating
  const ratingScore = (review.rating / 5) * 2;
  
  const totalScore = positiveScore - negativeScore + ratingScore;
  
  let sentiment: "positive" | "neutral" | "negative";
  if (totalScore > 1.5 || (review.rating >= 4 && positiveWords.length > negativeWords.length)) {
    sentiment = "positive";
  } else if (totalScore < -1 || (review.rating <= 2 && negativeWords.length > 0)) {
    sentiment = "negative";
  } else {
    sentiment = "neutral";
  }

  return {
    review,
    sentiment,
    score: totalScore,
    positiveWords,
    negativeWords,
  };
}

function calculateSentimentScore(results: ReviewSentiment[]): number {
  if (results.length === 0) return 50;

  const totalScore = results.reduce((sum, r) => {
    const baseScore = r.sentiment === "positive" ? 80 : r.sentiment === "negative" ? 20 : 50;
    const ratingBonus = (r.review.rating / 5) * 20;
    return sum + baseScore + ratingBonus;
  }, 0);

  return Math.round(totalScore / results.length);
}

function determineOverallSentiment(
  score: number,
  distribution: { positive: number; neutral: number; negative: number }
): "positive" | "neutral" | "negative" | "mixed" {
  if (distribution.positive > 60 && distribution.negative < 20) {
    return "positive";
  } else if (distribution.negative > 50 && distribution.positive < 25) {
    return "negative";
  } else if (Math.abs(distribution.positive - distribution.negative) < 15) {
    return "mixed";
  } else {
    return "neutral";
  }
}

function extractProsAndCons(
  reviews: Review[],
  sentimentResults: ReviewSentiment[]
): { pros: string[]; cons: string[] } {
  const prosSet = new Set<string>();
  const consSet = new Set<string>();

  sentimentResults.forEach((result) => {
    if (result.sentiment === "positive" && result.positiveWords.length > 0) {
      // Extract key positive phrases
      const text = `${result.review.title} ${result.review.comment}`.toLowerCase();
      
      POSITIVE_KEYWORDS.forEach((keyword) => {
        if (text.includes(keyword)) {
          const context = extractContext(text, keyword);
          if (context && context.length > 5) {
            prosSet.add(capitalizeFirst(context));
          }
        }
      });
    }

    if (result.sentiment === "negative" && result.negativeWords.length > 0) {
      const text = `${result.review.title} ${result.review.comment}`.toLowerCase();
      
      NEGATIVE_KEYWORDS.forEach((keyword) => {
        if (text.includes(keyword)) {
          const context = extractContext(text, keyword);
          if (context && context.length > 5) {
            consSet.add(capitalizeFirst(context));
          }
        }
      });
    }
  });

  // Limit and deduplicate
  const pros = Array.from(prosSet).slice(0, 5);
  const cons = Array.from(consSet).slice(0, 5);

  return { pros, cons };
}

function extractContext(text: string, keyword: string, windowSize = 30): string | null {
  const index = text.indexOf(keyword);
  if (index === -1) return null;

  const start = Math.max(0, index - windowSize);
  const end = Math.min(text.length, index + keyword.length + windowSize);
  
  let context = text.slice(start, end);
  
  // Clean up context
  context = context.replace(/^[^\s]*\s/, "").replace(/\s[^\s]*$/, "");
  
  return context.trim();
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function analyzeThemes(reviews: Review[]): ThemeAnalysis[] {
  const themeData: Map<string, { sentiment: number; mentions: number; quotes: string[] }> = new Map();

  reviews.forEach((review) => {
    const text = `${review.title} ${review.comment}`.toLowerCase();
    const sentiment = review.rating >= 4 ? 1 : review.rating <= 2 ? -1 : 0;

    Object.entries(THEME_PATTERNS).forEach(([theme, patterns]) => {
      const matches = patterns.filter((pattern) => text.includes(pattern));
      
      if (matches.length > 0) {
        const existing = themeData.get(theme) || { sentiment: 0, mentions: 0, quotes: [] };
        existing.sentiment += sentiment;
        existing.mentions += matches.length;
        
        if (existing.quotes.length < 3) {
          const quote = review.title.length > 50 ? review.title.slice(0, 50) + "..." : review.title;
          if (!existing.quotes.includes(quote)) {
            existing.quotes.push(quote);
          }
        }
        
        themeData.set(theme, existing);
      }
    });
  });

  // Convert to ThemeAnalysis array
  const themes: ThemeAnalysis[] = [];
  themeData.forEach((data, theme) => {
    if (data.mentions >= 2) { // Only include themes mentioned at least twice
      themes.push({
        theme,
        sentiment: data.sentiment > 0 ? "positive" : data.sentiment < 0 ? "negative" : "neutral",
        mentionCount: data.mentions,
        sampleQuotes: data.quotes,
      });
    }
  });

  // Sort by mention count
  return themes.sort((a, b) => b.mentionCount - a.mentionCount).slice(0, 5);
}

function generateSummaryText(data: {
  overallSentiment: string;
  sentimentScore: number;
  averageRating: number;
  totalReviews: number;
  pros: string[];
  cons: string[];
  keyThemes: ThemeAnalysis[];
  recommendationRate: number;
}): string {
  const { overallSentiment, averageRating, totalReviews, pros, cons, keyThemes, recommendationRate } = data;

  const sentimentText = {
    positive: "Customers are highly satisfied",
    neutral: "Customers have mixed feelings",
    negative: "Customers have expressed concerns",
    mixed: "Customer opinions are divided",
  }[overallSentiment];

  const ratingText = averageRating >= 4.5
    ? "exceptional"
    : averageRating >= 4
    ? "excellent"
    : averageRating >= 3.5
    ? "very good"
    : averageRating >= 3
    ? "good"
    : averageRating >= 2.5
    ? "average"
    : "below average";

  let summary = `${sentimentText} with this product, giving it an ${ratingText} rating of ${averageRating.toFixed(1)} out of 5 stars based on ${totalReviews} reviews. `;

  if (recommendationRate >= 80) {
    summary += `An impressive ${Math.round(recommendationRate)}% of customers would recommend this product. `;
  } else if (recommendationRate >= 60) {
    summary += `${Math.round(recommendationRate)}% of customers would recommend this product. `;
  }

  if (pros.length > 0) {
    summary += `Customers particularly appreciate the ${pros.slice(0, 2).join(" and ")}. `;
  }

  if (cons.length > 0) {
    summary += `Some concerns include ${cons.slice(0, 2).join(" and ")}. `;
  }

  if (keyThemes.length > 0) {
    const topTheme = keyThemes[0];
    summary += `${topTheme.theme} is the most discussed aspect, with ${topTheme.sentiment} sentiment.`;
  }

  return summary.trim();
}

/**
 * Get a short, punchy summary for display cards
 */
export function getQuickSummary(reviews: Review[]): string {
  if (reviews.length === 0) return "No reviews yet";

  const summary = summarizeReviews(reviews);
  
  const emoji = {
    positive: "👍",
    neutral: "👌",
    negative: "👎",
    mixed: "🤔",
  }[summary.overallSentiment];

  return `${emoji} ${summary.overallSentiment === "positive" ? "Loved" : summary.overallSentiment === "negative" ? "Issues reported" : "Mixed feedback"} by customers (${summary.averageRating.toFixed(1)}★)`;
}

/**
 * Get sentiment badge color
 */
export function getSentimentColor(sentiment: string): string {
  switch (sentiment) {
    case "positive":
      return "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400";
    case "negative":
      return "text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400";
    case "mixed":
      return "text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400";
    default:
      return "text-zinc-600 bg-zinc-100 dark:bg-zinc-900/30 dark:text-zinc-400";
  }
}
