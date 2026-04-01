import type { Product } from "@/types";

export const products: Product[] = [
  {
    id: "1",
    name: "Premium Wireless Headphones",
    description: "Experience crystal-clear audio with our flagship wireless headphones. Featuring active noise cancellation, 40-hour battery life, and premium materials for all-day comfort.",
    price: 349,
    originalPrice: 399,
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"],
    category: "Audio",
    rating: 4.9,
    reviewCount: 2847,
    inStock: true,
    stockQuantity: 50,
    features: [
      "Active Noise Cancellation",
      "40-hour battery life",
      "Premium aluminum construction",
      "Spatial audio support",
      "Multipoint connectivity",
    ],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
  },
  {
    id: "2",
    name: "Smart Watch Pro",
    description: "The ultimate companion for your digital life. Advanced health monitoring, seamless connectivity, and elegant design that transitions from workout to boardroom.",
    price: 499,
    images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"],
    category: "Wearables",
    rating: 4.8,
    reviewCount: 1923,
    inStock: true,
    stockQuantity: 35,
    features: [
      "ECG & Blood Oxygen monitoring",
      "7-day battery life",
      "Water resistant to 50m",
      "Always-on Retina display",
      "Cellular connectivity",
    ],
    createdAt: "2024-01-02T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
  },
  {
    id: "3",
    name: "Ultra-Slim Laptop",
    description: "Power meets portability. The thinnest laptop in its class delivers professional-grade performance with an stunning display and all-day battery.",
    price: 1299,
    originalPrice: 1499,
    images: ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80"],
    category: "Computers",
    rating: 4.7,
    reviewCount: 856,
    inStock: true,
    stockQuantity: 20,
    features: [
      "M3 Pro chip",
      "18-hour battery life",
      "14.2\" Liquid Retina XDR display",
      "18GB unified memory",
      "512GB SSD storage",
    ],
    createdAt: "2024-01-03T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
  },
  {
    id: "4",
    name: "Wireless Charging Stand",
    description: "Effortless charging at the perfect angle. MagSafe-compatible design keeps your device secure while charging at maximum speed.",
    price: 79,
    images: ["https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=800&q=80"],
    category: "Accessories",
    rating: 4.6,
    reviewCount: 3421,
    inStock: true,
    stockQuantity: 100,
    features: [
      "15W fast wireless charging",
      "MagSafe compatible",
      "Adjustable viewing angle",
      "LED charging indicator",
      "Case-friendly design",
    ],
    createdAt: "2024-01-04T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
  },
  {
    id: "5",
    name: "Portable Bluetooth Speaker",
    description: "Room-filling sound in a compact design. Waterproof, dustproof, and ready for any adventure with 20 hours of playback.",
    price: 179,
    images: ["https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80"],
    category: "Audio",
    rating: 4.8,
    reviewCount: 2156,
    inStock: true,
    stockQuantity: 45,
    features: [
      "360° immersive sound",
      "20-hour battery life",
      "IP67 waterproof rating",
      "PartyBoost pairing",
      "Built-in powerbank",
    ],
    createdAt: "2024-01-05T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
  },
  {
    id: "6",
    name: "Mechanical Keyboard",
    description: "Precision typing redefined. Custom mechanical switches, aircraft-grade aluminum frame, and per-key RGB lighting.",
    price: 199,
    images: ["https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80"],
    category: "Accessories",
    rating: 4.9,
    reviewCount: 1567,
    inStock: false,
    stockQuantity: 0,
    features: [
      "Hot-swappable switches",
      "Aircraft-grade aluminum",
      "Per-key RGB lighting",
      "Wireless & wired modes",
      "4000mAh battery",
    ],
    createdAt: "2024-01-06T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
  },
];

export function getProductById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function getProductsByCategory(category: string): Product[] {
  return products.filter((product) => product.category === category);
}

export function getCategories(): string[] {
  return Array.from(new Set(products.map((p) => p.category)));
}
