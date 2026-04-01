"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ProductCard } from "@/components/products/ProductCard";
import { SkeletonProductCard } from "@/components/ui/Skeleton";
import { products } from "@/data/products";
import { generateRecommendations, getUserProfile, generateSessionId, trackBehavior } from "@/lib/ai/engine";
import type { AIProductRecommendation } from "@/types/ai";

export function AIRecommendedProducts() {
  const [recommendations, setRecommendations] = useState<AIProductRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const sessionId = generateSessionId();
    const profile = getUserProfile(sessionId);
    const recs = generateRecommendations(products, profile, 4);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecommendations(recs);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(false);
  }, []);

  const handleProductView = (productId: string) => {
    const sessionId = generateSessionId();
    trackBehavior({
      sessionId,
      type: "view",
      productId,
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <section className="relative mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/2 left-1/4 h-64 w-64 -translate-y-1/2 rounded-full bg-indigo-400/5 blur-3xl" />
        <div className="absolute top-1/2 right-1/4 h-64 w-64 -translate-y-1/2 rounded-full bg-purple-400/5 blur-3xl" />
      </div>

      <div className="flex items-end justify-between">
        <div>
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
              Recommended For You
            </h2>
            <motion.div
              className="relative overflow-hidden rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-3 py-1"
              whileHover={{ scale: 1.05 }}
            >
              <span className="relative z-10 flex items-center gap-1 text-xs font-semibold text-white">
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                AI Powered
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            </motion.div>
          </motion.div>
          <motion.p
            className="mt-4 text-lg text-zinc-600 dark:text-zinc-400"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {recommendations.length > 0
              ? recommendations[0]?.reason || "Personalized picks just for you"
              : "AI-curated picks based on your interests"}
          </motion.p>
        </div>
      </div>

      <motion.div
        className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        {isLoading
          ? [...Array(4)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <SkeletonProductCard />
              </motion.div>
            ))
          : recommendations.map((rec, index) => {
              const product = products.find((p) => p.id === rec.productId);
              if (!product) return null;
              return (
                <motion.div
                  key={rec.productId}
                  onClick={() => handleProductView(product.id)}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -8 }}
                >
                  <ProductCard product={product} index={index} />
                </motion.div>
              );
            })}
      </motion.div>

      {/* AI Insight Banner */}
      {!isLoading && recommendations.length > 0 && (
        <motion.div
          className="mt-8 flex items-center justify-center gap-2 text-sm text-zinc-500 dark:text-zinc-400"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <svg className="h-4 w-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <span>Powered by advanced AI to match your preferences</span>
        </motion.div>
      )}
    </section>
  );
}
