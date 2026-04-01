/**
 * AI Product Description Generator
 * Generates compelling product descriptions using template-based AI simulation
 */

export interface DescriptionGenerationOptions {
  tone?: "professional" | "casual" | "luxury" | "technical" | "friendly";
  length?: "short" | "medium" | "long";
  focus?: "features" | "benefits" | "both";
  includeSEO?: boolean;
}

export interface GeneratedDescription {
  short: string;
  medium: string;
  long: string;
  metaDescription: string;
  highlights: string[];
}

// Tone-specific templates
const TONE_TEMPLATES = {
  professional: {
    openers: [
      "Introducing the {product} - a testament to excellence in {category}.",
      "Experience premium quality with the {product}, designed for discerning customers.",
      "The {product} represents the pinnacle of {category} engineering.",
    ],
    connectors: [
      "Furthermore,",
      "Additionally,",
      "Moreover,",
      "In addition,",
    ],
    closers: [
      "Invest in quality. Invest in {product}.",
      "The professional choice for demanding applications.",
      "Engineered for those who accept nothing less than excellence.",
    ],
  },
  casual: {
    openers: [
      "Meet your new favorite {product}! It's about to change how you think about {category}.",
      "Looking for the perfect {category}? Say hello to the {product}!",
      "We're excited to bring you the {product} - your go-to for all things {category}.",
    ],
    connectors: [
      "Plus,",
      "And here's the best part,",
      "But wait, there's more,",
      "Oh, and",
    ],
    closers: [
      "Trust us, you're going to love this!",
      "Ready to upgrade your {category} game?",
      "Your future self will thank you!",
    ],
  },
  luxury: {
    openers: [
      "Indulge in the extraordinary with the {product}, where sophistication meets innovation.",
      "Experience unparalleled elegance with the {product}, a masterpiece in {category}.",
      "The {product} - an exclusive creation for those who demand the finest in {category}.",
    ],
    connectors: [
      "Complemented by",
      "Enhanced with",
      "Adorned with",
      "Elevated by",
    ],
    closers: [
      "Because you deserve nothing but the extraordinary.",
      "Luxury redefined. Excellence delivered.",
      "The epitome of refined taste.",
    ],
  },
  technical: {
    openers: [
      "The {product} delivers advanced {category} capabilities with precision engineering.",
      "Engineered for performance, the {product} features cutting-edge {category} technology.",
      "Technical specifications meet real-world application in the {product}.",
    ],
    connectors: [
      "Technical specifications include",
      "Engineered with",
      "Featuring",
      "Equipped with",
    ],
    closers: [
      "Optimized for maximum performance and reliability.",
      "Built to exceed technical standards.",
      "Precision engineering for demanding users.",
    ],
  },
  friendly: {
    openers: [
      "We think you'll absolutely love the {product}! It's perfect for anyone who enjoys {category}.",
      "Let us introduce you to the {product} - it's like having a helpful friend in {category} form!",
      "Good news! The {product} is here to make your {category} experience wonderful.",
    ],
    connectors: [
      "And guess what?",
      "Here's something cool:",
      "We also love that",
      "Another great thing is",
    ],
    closers: [
      "We can't wait for you to try it!",
      "Happy shopping!",
      "Here's to making great choices!",
    ],
  },
};

// Feature-benefit mappings
const FEATURE_BENEFIT_MAP: Record<string, string> = {
  wireless: "Enjoy complete freedom of movement without tangled cables",
  bluetooth: "Seamlessly connect to all your devices with the latest Bluetooth technology",
  "noise cancelling": "Immerse yourself in pure audio with advanced noise cancellation",
  "long battery": "Go days without charging thanks to exceptional battery life",
  "fast charging": "Get hours of use from just minutes of charging",
  waterproof: "Don't let weather stop you - fully protected against water",
  portable: "Take it anywhere with its compact, travel-friendly design",
  premium: "Experience luxury with premium materials and craftsmanship",
  lightweight: "Barely there comfort with feather-light construction",
  durable: "Built to last with rugged, long-lasting materials",
};

// Category-specific keywords
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  audio: ["sound quality", "audio experience", "immersive sound", "crystal clear audio", "rich bass", "treble"],
  wearables: ["fitness tracking", "health monitoring", "daily activity", "wellness goals", "smart notifications"],
  computers: ["processing power", "multitasking", "productivity", "performance", "computing experience"],
  accessories: ["essential addition", "perfect companion", "enhanced functionality", "convenience"],
  phones: ["mobile experience", "connectivity", "smart features", "communication"],
  gaming: ["gaming performance", "immersive gameplay", "responsive controls", "competitive edge"],
  camera: ["image quality", "photography", "stunning photos", "video recording", "visual storytelling"],
};

export function generateProductDescription(
  productName: string,
  category: string,
  features: string[] = [],
  price: number,
  options: DescriptionGenerationOptions = {}
): GeneratedDescription {
  const {
    tone = "professional",
    focus = "both",
    includeSEO = true,
  } = options;

  const templates = TONE_TEMPLATES[tone];
  const categoryLower = category.toLowerCase();
  
  // Find matching category keywords
  let categoryTerms = CATEGORY_KEYWORDS.audio; // default
  for (const [key, terms] of Object.entries(CATEGORY_KEYWORDS)) {
    if (categoryLower.includes(key)) {
      categoryTerms = terms;
      break;
    }
  }

  // Generate feature highlights
  const highlights = features.slice(0, 5).map((feature) => {
    const featureLower = feature.toLowerCase();
    const benefit = FEATURE_BENEFIT_MAP[featureLower] || `Features ${feature.toLowerCase()}`;
    return `• ${benefit}`;
  });

  // Add price-based positioning
  let pricePositioning = "";
  if (price < 100) {
    pricePositioning = "Exceptional value without compromising on quality.";
  } else if (price < 500) {
    pricePositioning = "Premium features at a competitive price point.";
  } else if (price < 1000) {
    pricePositioning = "Professional-grade quality worth the investment.";
  } else {
    pricePositioning = "The ultimate choice for those who demand the best.";
  }

  // Generate descriptions
  const opener = templates.openers[Math.floor(Math.random() * templates.openers.length)]
    .replace("{product}", productName)
    .replace("{category}", category);

  const connector = templates.connectors[Math.floor(Math.random() * templates.connectors.length)];
  
  const closer = templates.closers[Math.floor(Math.random() * templates.closers.length)]
    .replace("{product}", productName);

  // Feature/benefit content
  let featureContent = "";
  if (focus !== "benefits" && features.length > 0) {
    featureContent = ` Key features include ${features.slice(0, 3).join(", ")}.`;
  }
  
  if (focus !== "features") {
    featureContent += ` ${connector} ${categoryTerms[Math.floor(Math.random() * categoryTerms.length)]} that elevates your experience.`;
  }

  // Short description (1-2 sentences)
  const short = `${opener}${featureContent} ${pricePositioning}`;

  // Medium description (2-3 sentences)
  const medium = `${opener}${featureContent} ${connector} ${categoryTerms[Math.floor(Math.random() * categoryTerms.length)]}. ${pricePositioning} ${closer}`;

  // Long description (paragraph)
  const additionalContent = features.length > 3
    ? ` ${templates.connectors[Math.floor(Math.random() * templates.connectors.length)]} With ${features.slice(3).join(", ")}, this product delivers comprehensive functionality.`
    : "";
  
  const long = `${opener}${featureContent}${additionalContent} ${connector} ${categoryTerms[Math.floor(Math.random() * categoryTerms.length)]} ensures outstanding performance. ${pricePositioning} Whether you're a professional or enthusiast, the ${productName} exceeds expectations. ${closer}`;

  // SEO meta description
  const metaDescription = includeSEO
    ? `Shop ${productName} - Premium ${category} with ${features.slice(0, 2).join(", ")}. ${pricePositioning} Free shipping available.`
    : short;

  return {
    short,
    medium,
    long,
    metaDescription,
    highlights,
  };
}

export function enhanceExistingDescription(
  existingDescription: string,
  productName: string,
  features: string[] = [],
  tone: DescriptionGenerationOptions["tone"] = "professional"
): string {
  if (!existingDescription.trim()) {
    return generateProductDescription(productName, "product", features, 100, { tone }).medium;
  }

  // Add feature highlights if missing
  const hasFeatures = features.some((f) => existingDescription.toLowerCase().includes(f.toLowerCase()));
  
  if (!hasFeatures && features.length > 0) {
    const featureList = features.slice(0, 3).join(", ");
    return `${existingDescription}\n\nKey Features: ${featureList}.`;
  }

  // Add call-to-action if missing
  const hasCTA = /(shop|buy|order|get|discover|explore)/i.test(existingDescription);
  if (!hasCTA) {
    const ctas = [
      "\n\nDiscover why customers love this product.",
      "\n\nAdd to cart today and experience the difference.",
      "\n\nLimited stock available - order now.",
    ];
    return `${existingDescription}${ctas[Math.floor(Math.random() * ctas.length)]}`;
  }

  return existingDescription;
}

export function generateProductTitle(
  baseName: string,
  category: string,
  features: string[] = [],
  style: "concise" | "descriptive" | "seo" = "descriptive"
): string {
  const keyFeatures = features.slice(0, 2).map((f) => {
    // Convert to title case and shorten
    const words = f.split(" ");
    return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  });

  switch (style) {
    case "concise":
      return baseName;
    
    case "seo":
      return `${baseName} - Premium ${category} ${keyFeatures.join(" | ")} | High Quality`;
    
    case "descriptive":
    default:
      return keyFeatures.length > 0
        ? `${baseName} - ${keyFeatures.join(", ")} ${category}`
        : `${baseName} - Premium ${category}`;
  }
}
