"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { ReviewSummarizer } from "@/components/ai/ReviewSummarizer";
import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "@/lib/utils";
import type { Review } from "@/types";

// Sample reviews data (in production, fetch from Firestore)
const sampleReviews: Review[] = [
  {
    id: "1",
    productId: "1",
    userId: "user1",
    userName: "Alex Thompson",
    rating: 5,
    title: "Absolutely incredible sound quality",
    comment: "These headphones exceeded all my expectations. The noise cancellation is top-notch and the battery life is amazing. Worth every penny.",
    createdAt: "2024-01-15",
    verified: true,
    helpful: 42,
  },
  {
    id: "2",
    productId: "1",
    userId: "user2",
    userName: "Sarah Chen",
    rating: 4,
    title: "Great but pricey",
    comment: "Sound quality is phenomenal and they're very comfortable for long listening sessions. Only downside is the price point.",
    createdAt: "2024-01-10",
    verified: true,
    helpful: 28,
  },
  {
    id: "3",
    productId: "1",
    userId: "user3",
    userName: "Michael Roberts",
    rating: 5,
    title: "Best headphones I've ever owned",
    comment: "The build quality is exceptional. They feel premium and the sound is crystal clear. Highly recommend for audiophiles.",
    createdAt: "2024-01-05",
    verified: true,
    helpful: 35,
  },
];

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  category: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  features?: string[];
}

interface RelatedProduct {
  id: string;
  name: string;
  price: number;
  images: string[];
  category: string;
}

interface ProductDetailProps {
  product: Product;
  relatedProducts: RelatedProduct[];
}

export function ProductDetail({ product, relatedProducts }: ProductDetailProps) {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8">
        <ol className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
          <li>
            <Link href="/" className="hover:text-zinc-900 dark:hover:text-white">
              Home
            </Link>
          </li>
          <li>/</li>
          <li>
            <Link href="/products" className="hover:text-zinc-900 dark:hover:text-white">
              Products
            </Link>
          </li>
          <li>/</li>
          <li className="text-zinc-900 dark:text-white">{product.name}</li>
        </ol>
      </nav>

      {/* Product Details */}
      <div className="grid gap-12 lg:grid-cols-2">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-zinc-100 dark:bg-zinc-800">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>

        {/* Info */}
        <div className="flex flex-col justify-center">
          <ProductInfo product={product} />
        </div>
      </div>

      {/* Features */}
      {product.features && (
        <div className="mt-24">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Features
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {product.features.map((feature) => (
              <Card key={feature} variant="bordered">
                <CardContent className="flex items-center gap-3 pt-4">
                  <svg
                    className="h-5 w-5 text-green-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span className="text-zinc-700 dark:text-zinc-300">{feature}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Reviews Section */}
      <ReviewsSection productId={product.id} />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-24 border-t border-zinc-200 pt-16 dark:border-zinc-800">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            You May Also Like
          </h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((relatedProduct) => (
              <a key={relatedProduct.id} href={`/products/${relatedProduct.id}`}>
                <Card variant="elevated" className="group overflow-hidden">
                  <div className="relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <Image
                      src={relatedProduct.images[0]}
                      alt={relatedProduct.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    />
                  </div>
                  <CardContent className="space-y-2 pt-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {relatedProduct.category}
                    </p>
                    <h3 className="font-semibold text-zinc-900 dark:text-white">
                      {relatedProduct.name}
                    </h3>
                    <p className="text-lg font-semibold text-zinc-900 dark:text-white">
                      {formatPrice(relatedProduct.price)}
                    </p>
                  </CardContent>
                </Card>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ProductInfo({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
    }, quantity);
  };

  return (
    <div>
      <p className="text-sm font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {product.category}
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
        {product.name}
      </h1>

      {/* Rating */}
      <div className="mt-4 flex items-center gap-4">
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <svg
              key={i}
              className={`h-5 w-5 ${
                i < Math.floor(product.rating)
                  ? "fill-amber-400"
                  : "fill-zinc-300 dark:fill-zinc-700"
              }`}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          {product.rating} ({product.reviewCount.toLocaleString()} reviews)
        </span>
      </div>

      {/* Price */}
      <div className="mt-6">
        <div className="flex items-center gap-3">
          <p className="text-4xl font-semibold text-zinc-900 dark:text-white">
            {formatPrice(product.price)}
          </p>
          {product.originalPrice && product.originalPrice > product.price && (
            <>
              <p className="text-xl text-zinc-400 line-through">
                {formatPrice(product.originalPrice)}
              </p>
              <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-600 dark:bg-red-900/30 dark:text-red-400">
                Save {formatPrice(product.originalPrice - product.price)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Description */}
      <p className="mt-6 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
        {product.description}
      </p>

      {/* Stock Status */}
      <div className="mt-6 flex items-center gap-2">
        <div
          className={`h-2 w-2 rounded-full ${
            product.inStock ? "bg-green-500" : "bg-red-500"
          }`}
        />
        <span
          className={`text-sm font-medium ${
            product.inStock
              ? "text-green-600 dark:text-green-400"
              : "text-red-600 dark:text-red-400"
          }`}
        >
          {product.inStock ? "In Stock" : "Out of Stock"}
        </span>
      </div>

      {/* Quantity & Actions */}
      <div className="mt-8 flex gap-4">
        {product.inStock && (
          <>
            <div className="flex items-center rounded-full border border-zinc-300 dark:border-zinc-700">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="flex h-12 w-12 items-center justify-center rounded-l-full text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                aria-label="Decrease quantity"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 12H4" />
                </svg>
              </button>
              <span className="w-12 text-center text-base font-medium text-zinc-900 dark:text-white">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(Math.min(10, quantity + 1))}
                className="flex h-12 w-12 items-center justify-center rounded-r-full text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                aria-label="Increase quantity"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
            <Button size="lg" onClick={handleAddToCart} className="flex-1">
              Add to Cart
            </Button>
          </>
        )}
        <Button size="lg" variant="outline">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </Button>
      </div>
    </div>
  );
}

function ReviewsSection({ productId }: { productId: string }) {
  const [reviews] = useState<Review[]>(sampleReviews.filter(r => r.productId === productId));
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="mt-24 border-t border-zinc-200 pt-16 dark:border-zinc-800">
      {/* AI Review Summary */}
      <ReviewSummarizer reviews={reviews} className="mb-12" />

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          All Reviews
        </h2>
        <Button variant="outline" onClick={() => setShowForm(!showForm)}>
          Write a Review
        </Button>
      </div>

      {/* Review Form */}
      {showForm && (
        <div className="mt-8 rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">Write a Review</h3>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Share your experience with other customers
          </p>
          <form className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Rating
              </label>
              <div className="mt-1 flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="text-zinc-400 hover:text-amber-400"
                  >
                    <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Title
              </label>
              <input
                type="text"
                className="mt-1 block w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                placeholder="Sum up your experience"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Review
              </label>
              <textarea
                rows={4}
                className="mt-1 block w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                placeholder="Share details about your experience"
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button type="submit">Submit Review</Button>
            </div>
          </form>
        </div>
      )}

      {/* Reviews List */}
      <div className="mt-12 space-y-6">
        {reviews.map((review) => (
          <div
            key={review.id}
            className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-zinc-900 dark:text-white">
                    {review.userName}
                  </span>
                  {review.verified && (
                    <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Verified
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`h-4 w-4 ${
                          i < review.rating
                            ? "fill-amber-400"
                            : "fill-zinc-300 dark:fill-zinc-700"
                        }`}
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">
                    {new Date(review.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </div>
            <h4 className="mt-4 font-medium text-zinc-900 dark:text-white">
              {review.title}
            </h4>
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">{review.comment}</p>
            <div className="mt-4 flex items-center gap-4">
              <button className="flex items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                </svg>
                Helpful ({review.helpful})
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
