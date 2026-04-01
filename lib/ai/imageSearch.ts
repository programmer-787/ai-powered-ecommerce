/**
 * AI Image-Based Product Search
 * Analyzes uploaded images to find similar products based on color, shape, and features
 */

import type { Product } from "@/types";

export interface ImageAnalysisResult {
  dominantColors: string[];
  colorPalette: ColorDistribution[];
  brightness: number;
  contrast: number;
  detectedShapes: string[];
  complexity: number;
  aspectRatio: number;
}

export interface ColorDistribution {
  color: string;
  percentage: number;
  hex: string;
}

export interface ImageSearchResult {
  productId: string;
  similarityScore: number;
  matchReasons: string[];
  product: Product;
}

export interface ImageSearchOptions {
  maxResults?: number;
  minSimilarity?: number;
  weightColor?: number;
  weightBrightness?: number;
  weightCategory?: number;
}

/**
 * Extract color information from an image URL using canvas
 */
export async function analyzeImageColors(imageUrl: string): Promise<ColorDistribution[]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }

        // Resize for faster processing
        const maxSize = 100;
        const scale = Math.min(maxSize / img.width, maxSize / img.height);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const colors = quantizeColors(imageData.data, 8);
        
        resolve(colors);
      } catch (error) {
        reject(error);
      }
    };
    
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = imageUrl;
  });
}

/**
 * Quantize image colors to find dominant colors
 */
function quantizeColors(data: Uint8ClampedArray, colorCount: number): ColorDistribution[] {
  const colorMap = new Map<string, number>();
  const totalPixels = data.length / 4;
  
  // Sample pixels (skip some for performance)
  const sampleRate = 4;
  
  for (let i = 0; i < data.length; i += 4 * sampleRate) {
    const r = Math.round(data[i] / 32) * 32;
    const g = Math.round(data[i + 1] / 32) * 32;
    const b = Math.round(data[i + 2] / 32) * 32;
    const a = data[i + 3];
    
    if (a < 128) continue; // Skip transparent pixels
    
    const key = `${r},${g},${b}`;
    colorMap.set(key, (colorMap.get(key) || 0) + 1);
  }
  
  // Sort by frequency and get top colors
  const sortedColors = Array.from(colorMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, colorCount);
  
  return sortedColors.map(([rgb, count]) => {
    const [r, g, b] = rgb.split(",").map(Number);
    return {
      color: rgb,
      percentage: (count / (totalPixels / sampleRate)) * 100,
      hex: rgbToHex(r, g, b),
    };
  });
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
}

/**
 * Calculate color similarity between two color palettes
 */
export function calculateColorSimilarity(
  colors1: ColorDistribution[],
  colors2: ColorDistribution[]
): number {
  if (colors1.length === 0 || colors2.length === 0) return 0;
  
  let totalSimilarity = 0;
  let totalWeight = 0;
  
  for (const color1 of colors1) {
    let bestMatch = 0;
    
    for (const color2 of colors2) {
      const similarity = 1 - colorDistance(color1.hex, color2.hex);
      const weight = Math.min(color1.percentage, color2.percentage) / 100;
      const matchScore = similarity * weight;
      
      if (matchScore > bestMatch) {
        bestMatch = matchScore;
      }
    }
    
    totalSimilarity += bestMatch * (color1.percentage / 100);
    totalWeight += color1.percentage / 100;
  }
  
  return totalWeight > 0 ? totalSimilarity / totalWeight : 0;
}

/**
 * Calculate distance between two hex colors (0-1 scale, 0 = same)
 */
function colorDistance(hex1: string, hex2: string): number {
  const r1 = parseInt(hex1.slice(1, 3), 16);
  const g1 = parseInt(hex1.slice(3, 5), 16);
  const b1 = parseInt(hex1.slice(5, 7), 16);
  
  const r2 = parseInt(hex2.slice(1, 3), 16);
  const g2 = parseInt(hex2.slice(3, 5), 16);
  const b2 = parseInt(hex2.slice(5, 7), 16);
  
  // Euclidean distance normalized to 0-1
  const distance = Math.sqrt(
    Math.pow(r2 - r1, 2) +
    Math.pow(g2 - g1, 2) +
    Math.pow(b2 - b1, 2)
  );
  
  return distance / Math.sqrt(3 * Math.pow(255, 2));
}

/**
 * Analyze an image for visual features
 */
export async function analyzeImage(imageUrl: string): Promise<ImageAnalysisResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    
    img.onload = async () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }
        
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        // Analyze brightness and contrast
        const brightness = calculateBrightness(imageData.data);
        const contrast = calculateContrast(imageData.data, brightness);
        
        // Get color palette
        const colorPalette = await analyzeImageColors(imageUrl);
        const dominantColors = colorPalette.slice(0, 3).map((c) => c.hex);
        
        // Detect shapes (simplified - based on edge detection simulation)
        const detectedShapes = detectSimpleShapes(imageData.data, canvas.width, canvas.height);
        
        // Calculate complexity (variance in colors)
        const complexity = calculateComplexity(imageData.data);
        
        resolve({
          dominantColors,
          colorPalette,
          brightness,
          contrast,
          detectedShapes,
          complexity,
          aspectRatio: img.width / img.height,
        });
      } catch (error) {
        reject(error);
      }
    };
    
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = imageUrl;
  });
}

function calculateBrightness(data: Uint8ClampedArray): number {
  let total = 0;
  let count = 0;
  
  for (let i = 0; i < data.length; i += 16) {
    if (data[i + 3] > 128) {
      const brightness = (data[i] * 299 + data[i + 1] * 587 + data[i + 2] * 114) / 1000;
      total += brightness / 255;
      count++;
    }
  }
  
  return count > 0 ? total / count : 0.5;
}

function calculateContrast(data: Uint8ClampedArray, brightness: number): number {
  let variance = 0;
  let count = 0;
  
  for (let i = 0; i < data.length; i += 16) {
    if (data[i + 3] > 128) {
      const pixelBrightness = (data[i] * 299 + data[i + 1] * 587 + data[i + 2] * 114) / 1000 / 255;
      variance += Math.pow(pixelBrightness - brightness, 2);
      count++;
    }
  }
  
  return count > 0 ? Math.sqrt(variance / count) : 0;
}

function detectSimpleShapes(
  data: Uint8ClampedArray,
  width: number,
  height: number
): string[] {
  const shapes: string[] = [];
  
  // Simple aspect ratio based shape detection
  const aspectRatio = width / height;
  
  if (aspectRatio > 1.5) {
    shapes.push("horizontal");
  } else if (aspectRatio < 0.67) {
    shapes.push("vertical");
  } else {
    shapes.push("square");
  }
  
  // Detect if image has rounded elements (simplified)
  const edgeVariance = calculateEdgeVariance(data, width);
  if (edgeVariance > 0.3) {
    shapes.push("organic");
  } else {
    shapes.push("geometric");
  }
  
  return shapes;
}

function calculateEdgeVariance(data: Uint8ClampedArray, width: number): number {
  // Simplified edge detection
  let variance = 0;
  let count = 0;
  
  for (let y = 1; y < Math.min(50, data.length / 4 / width - 1); y++) {
    for (let x = 1; x < Math.min(50, width - 1); x++) {
      const i = (y * width + x) * 4;
      const current = (data[i] + data[i + 1] + data[i + 2]) / 3;
      const right = (data[i + 4] + data[i + 5] + data[i + 6]) / 3;
      const diff = Math.abs(current - right) / 255;
      variance += diff;
      count++;
    }
  }
  
  return count > 0 ? variance / count : 0;
}

function calculateComplexity(data: Uint8ClampedArray): number {
  const uniqueColors = new Set<string>();
  
  for (let i = 0; i < data.length; i += 16) {
    if (data[i + 3] > 128) {
      const key = `${data[i]},${data[i + 1]},${data[i + 2]}`;
      uniqueColors.add(key);
    }
  }
  
  // Normalize to 0-1 scale
  return Math.min(1, uniqueColors.size / 1000);
}

/**
 * Search for products similar to an uploaded image
 */
export async function searchProductsByImage(
  imageUrl: string,
  products: Product[],
  options: ImageSearchOptions = {}
): Promise<ImageSearchResult[]> {
  const {
    maxResults = 8,
    minSimilarity = 0.3,
    weightColor = 0.5,
    weightBrightness = 0.2,
    weightCategory = 0.3,
  } = options;
  
  try {
    // Analyze the uploaded image
    const imageAnalysis = await analyzeImage(imageUrl);
    
    // Score each product
    const scoredProducts: ImageSearchResult[] = [];
    
    for (const product of products) {
      if (!product.inStock || !product.images.length) continue;
      
      const productImage = product.images[0];
      const productAnalysis = await analyzeImage(productImage);
      
      // Calculate similarity scores
      const colorSimilarity = calculateColorSimilarity(
        imageAnalysis.colorPalette,
        productAnalysis.colorPalette
      );
      
      const brightnessSimilarity = 1 - Math.abs(imageAnalysis.brightness - productAnalysis.brightness);
      
      // Category match bonus
      const categoryMatch = imageAnalysis.detectedShapes.some((shape) =>
        product.name.toLowerCase().includes(shape) ||
        product.category.toLowerCase().includes(shape)
      ) ? 1 : 0.5;
      
      // Weighted total score
      const totalScore =
        colorSimilarity * weightColor +
        brightnessSimilarity * weightBrightness +
        categoryMatch * weightCategory;
      
      if (totalScore >= minSimilarity) {
        const matchReasons: string[] = [];
        
        if (colorSimilarity > 0.6) {
          matchReasons.push(`Similar color palette (${Math.round(colorSimilarity * 100)}% match)`);
        }
        
        if (brightnessSimilarity > 0.7) {
          matchReasons.push("Similar lighting and tone");
        }
        
        if (categoryMatch > 0.8) {
          matchReasons.push(`Matches ${product.category} category`);
        }
        
        scoredProducts.push({
          productId: product.id,
          similarityScore: totalScore,
          matchReasons,
          product,
        });
      }
    }
    
    // Sort by similarity and return top results
    return scoredProducts
      .sort((a, b) => b.similarityScore - a.similarityScore)
      .slice(0, maxResults);
  } catch (error) {
    console.error("Image search failed:", error);
    return [];
  }
}

/**
 * Convert a File (from input) to a data URL
 */
export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Validate if a file is a valid image
 */
export function isValidImageFile(file: File): boolean {
  const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  return validTypes.includes(file.type) && file.size <= maxSize;
}
