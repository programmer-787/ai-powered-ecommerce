"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { summarizeReviews, getSentimentColor } from "@/lib/ai/reviewSummarizer";
import type { Review } from "@/types";

interface ReviewSummarizerProps {
  reviews: Review[];
  className?: string;
}

export function ReviewSummarizer({ reviews, className }: ReviewSummarizerProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const summary = useMemo(() => summarizeReviews(reviews), [reviews]);

  if (reviews.length === 0) {
    return (
      <div className={className}>
        <div className="text-center py-8">
          <svg className="mx-auto h-12 w-12 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">No reviews yet</p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">Be the first to review this product</p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Summary Card */}
      <motion.div
        className="rounded-2xl bg-gradient-to-br from-zinc-50 to-white p-6 shadow-lg dark:from-zinc-900 dark:to-zinc-900/50 border border-zinc-200 dark:border-zinc-800"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            {/* Rating Circle */}
            <div className="relative">
              <svg className="h-20 w-20 -rotate-90">
                <circle
                  className="text-zinc-200 dark:text-zinc-800"
                  strokeWidth="4"
                  stroke="currentColor"
                  fill="transparent"
                  r="36"
                  cx="40"
                  cy="40"
                />
                <motion.circle
                  className={
                    summary.sentimentScore >= 70
                      ? "text-emerald-500"
                      : summary.sentimentScore >= 40
                      ? "text-amber-500"
                      : "text-red-500"
                  }
                  strokeWidth="4"
                  strokeDasharray={226}
                  strokeDashoffset={226 - (226 * summary.sentimentScore) / 100}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                  r="36"
                  cx="40"
                  cy="40"
                  initial={{ strokeDashoffset: 226 }}
                  animate={{ strokeDashoffset: 226 - (226 * summary.sentimentScore) / 100 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-zinc-900 dark:text-white">
                  {summary.averageRating.toFixed(1)}
                </span>
                <span className="text-xs text-zinc-500">/ 5</span>
              </div>
            </div>

            {/* Stats */}
            <div>
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                Customer Reviews
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Based on {summary.totalReviews} {summary.totalReviews === 1 ? "review" : "reviews"}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getSentimentColor(summary.overallSentiment)}`}>
                  {summary.overallSentiment.charAt(0).toUpperCase() + summary.overallSentiment.slice(1)}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {Math.round(summary.recommendationRate)}% would recommend
                </span>
              </div>
            </div>
          </div>

          {/* Expand Button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <svg
              className={`h-5 w-5 text-zinc-500 transition-transform ${isExpanded ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {/* AI Summary */}
        <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 dark:from-indigo-950/30 dark:via-purple-950/30 dark:to-pink-950/30 rounded-xl border border-indigo-100 dark:border-indigo-800">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500">
              <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1">
                AI-Powered Summary
              </p>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {summary.summary}
              </p>
            </div>
          </div>
        </div>

        {/* Pros & Cons */}
        <div className="grid gap-4 sm:grid-cols-2 mb-6">
          {/* Pros */}
          {summary.pros.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 p-4 border border-emerald-100 dark:border-emerald-800"
            >
              <h4 className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-3">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                What Customers Love
              </h4>
              <ul className="space-y-2">
                {summary.pros.map((pro, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-2 text-sm text-emerald-700 dark:text-emerald-300"
                  >
                    <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-emerald-500" />
                    {pro}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Cons */}
          {summary.cons.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-xl bg-red-50 dark:bg-red-900/20 p-4 border border-red-100 dark:border-red-800"
            >
              <h4 className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-400 mb-3">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Areas of Concern
              </h4>
              <ul className="space-y-2">
                {summary.cons.map((con, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-2 text-sm text-red-700 dark:text-red-300"
                  >
                    <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-500" />
                    {con}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}
        </div>

        {/* Rating Distribution */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">Rating Distribution</h4>
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = summary.ratingDistribution[rating as 1 | 2 | 3 | 4 | 5];
              const percentage = (count / summary.totalReviews) * 100;
              
              return (
                <div key={rating} className="flex items-center gap-3">
                  <span className="w-8 text-sm text-zinc-600 dark:text-zinc-400">{rating}★</span>
                  <div className="flex-1 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${
                        rating >= 4
                          ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                          : rating >= 3
                          ? "bg-gradient-to-r from-amber-400 to-amber-500"
                          : "bg-gradient-to-r from-red-400 to-red-500"
                      }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                    />
                  </div>
                  <span className="w-10 text-right text-sm text-zinc-500 dark:text-zinc-400">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expandable Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4">
                {/* Key Themes */}
                {summary.keyThemes.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
                      Key Discussion Topics
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {summary.keyThemes.map((theme, index) => (
                        <motion.div
                          key={theme.theme}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                            theme.sentiment === "positive"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                              : theme.sentiment === "negative"
                              ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                              : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
                          }`}
                        >
                          {theme.theme} ({theme.mentionCount})
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl">
                    <p className="text-2xl font-bold text-zinc-900 dark:text-white">
                      {Math.round(summary.verifiedPurchaseRate)}%
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Verified Purchases</p>
                  </div>
                  <div className="text-center p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl">
                    <p className="text-2xl font-bold text-zinc-900 dark:text-white">
                      {Math.round(summary.sentimentDistribution.positive)}%
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Positive</p>
                  </div>
                  <div className="text-center p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl">
                    <p className="text-2xl font-bold text-zinc-900 dark:text-white">
                      {Math.round(summary.sentimentDistribution.negative)}%
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Negative</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
