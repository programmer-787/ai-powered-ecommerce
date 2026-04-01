"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { parseSearchQuery } from "@/lib/ai/engine";
import { products } from "@/data/products";
import { VoiceSearchButton } from "./VoiceSearchButton";

export function AISearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<{
    parsedQuery: ReturnType<typeof parseSearchQuery>;
    matchingProducts: Array<{ id: string; name: string; price: number; image: string; category: string }>;
  } | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle voice search transcript
  const handleVoiceTranscript = (transcript: string) => {
    setQuery(transcript);
    setIsOpen(true);
    inputRef.current?.focus();
  };

  // Load recent searches
  useEffect(() => {
    const stored = localStorage.getItem("lumina_recent_searches");
    if (stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRecentSearches(JSON.parse(stored));
    }
  }, []);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Process search query
  useEffect(() => {
    if (query.trim().length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSuggestions(null);
      return;
    }

    const parsed = parseSearchQuery(query);
    const matchingProducts = products
      .filter((p) => {
        const searchText = `${p.name} ${p.description} ${p.category} ${(p.features || []).join(" ")}`.toLowerCase();
        const matchesKeywords = parsed.parsedQuery.keywords.every((kw) => searchText.includes(kw));
        const matchesCategory = !parsed.parsedQuery.category || p.category.toLowerCase() === parsed.parsedQuery.category.toLowerCase();
        const matchesPrice = (!parsed.parsedQuery.minPrice || p.price >= parsed.parsedQuery.minPrice) &&
          (!parsed.parsedQuery.maxPrice || p.price <= parsed.parsedQuery.maxPrice);
        return matchesKeywords && matchesCategory && matchesPrice && p.inStock;
      })
      .slice(0, 5)
      .map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        image: p.images[0],
        category: p.category,
      }));

    setSuggestions({ parsedQuery: parsed, matchingProducts });
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const updated = [query, ...recentSearches.filter((s) => s !== query)].slice(0, 5);
    localStorage.setItem("lumina_recent_searches", JSON.stringify(updated));
    setRecentSearches(updated);

    const params = new URLSearchParams({ q: query });
    if (suggestions?.parsedQuery.parsedQuery.category) {
      params.set("category", suggestions.parsedQuery.parsedQuery.category);
    }
    if (suggestions?.parsedQuery.parsedQuery.maxPrice) {
      params.set("maxPrice", suggestions.parsedQuery.parsedQuery.maxPrice.toString());
    }
    router.push(`/products?${params.toString()}`);
    setIsOpen(false);
    setQuery("");
  };

  const handleRecentClick = (search: string) => {
    setQuery(search);
    inputRef.current?.focus();
  };

  const clearRecentSearches = () => {
    localStorage.removeItem("lumina_recent_searches");
    setRecentSearches([]);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl">
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <motion.input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Search products naturally (e.g., 'wireless headphones under $200')..."
            className="w-full rounded-full border border-zinc-300 bg-white/80 py-3 pl-12 pr-12 text-zinc-900 placeholder-zinc-400 backdrop-blur-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-white"
            initial={{ scale: 0.98 }}
            animate={{ scale: 1 }}
            whileFocus={{ scale: 1.01 }}
          />
          <motion.svg
            className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </motion.svg>
          <AnimatePresence>
            {query && (
              <motion.button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSuggestions(null);
                  inputRef.current?.focus();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        
        {/* Voice Search Button */}
        <VoiceSearchButton onTranscript={handleVoiceTranscript} />
      </form>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 right-0 mt-2 overflow-hidden rounded-2xl border border-zinc-200/50 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-zinc-800/50 dark:bg-zinc-950/95"
          >
            {suggestions ? (
              <div>
                {/* AI Parsed Info */}
                <AnimatePresence>
                  {(suggestions.parsedQuery.parsedQuery.category ||
                    suggestions.parsedQuery.parsedQuery.maxPrice ||
                    suggestions.parsedQuery.parsedQuery.features?.length) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex flex-wrap gap-2 border-b border-zinc-200/50 bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-pink-500/5 px-4 py-2 dark:border-zinc-800/50"
                    >
                      <span className="flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        AI detected:
                      </span>
                      {suggestions.parsedQuery.parsedQuery.category && (
                        <motion.span
                          className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                        >
                          {suggestions.parsedQuery.parsedQuery.category}
                        </motion.span>
                      )}
                      {suggestions.parsedQuery.parsedQuery.maxPrice && (
                        <motion.span
                          className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-900/50 dark:text-purple-300"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                        >
                          under ${suggestions.parsedQuery.parsedQuery.maxPrice}
                        </motion.span>
                      )}
                      {suggestions.parsedQuery.parsedQuery.features?.map((feature, index) => (
                        <motion.span
                          key={feature}
                          className="rounded-full bg-pink-100 px-2 py-0.5 text-xs font-medium text-pink-700 capitalize dark:bg-pink-900/50 dark:text-pink-300"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          {feature}
                        </motion.span>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Matching Products */}
                {suggestions.matchingProducts.length > 0 ? (
                  <motion.div
                    className="p-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    <p className="px-2 pb-2 text-xs font-medium text-zinc-500">
                      {suggestions.matchingProducts.length} matching product{suggestions.matchingProducts.length !== 1 ? "s" : ""}
                    </p>
                    {suggestions.matchingProducts.map((product, index) => (
                      <motion.a
                        key={product.id}
                        href={`/products/${product.id}`}
                        className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => setIsOpen(false)}
                        whileHover={{ x: 4 }}
                      >
                        <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-gradient-to-br from-zinc-100 to-zinc-50 dark:from-zinc-800 dark:to-zinc-700">
                          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">{product.name}</p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">{product.category} • ${product.price}</p>
                        </div>
                        <motion.svg
                          className="h-4 w-4 text-zinc-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          animate={{ x: [0, 4, 0] }}
                          transition={{ duration: 1, repeat: Infinity, delay: index * 0.2 }}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                        </motion.svg>
                      </motion.a>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    className="px-4 py-8 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <svg className="mx-auto h-10 w-10 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
                      No products match your search. Try different keywords.
                    </p>
                  </motion.div>
                )}
              </div>
            ) : recentSearches.length > 0 ? (
              <motion.div
                className="p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-zinc-500">Recent searches</p>
                  <motion.button
                    onClick={clearRecentSearches}
                    className="text-xs text-zinc-400 hover:text-zinc-600"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Clear all
                  </motion.button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {recentSearches.map((search, index) => (
                    <motion.button
                      key={search}
                      onClick={() => handleRecentClick(search)}
                      className="rounded-full bg-zinc-100 px-3 py-1.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {search}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                className="px-4 py-8 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <svg className="mx-auto h-10 w-10 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
                  Start typing to search products...
                </p>
              </motion.div>
            )}

            <div className="border-t border-zinc-200/50 bg-gradient-to-r from-zinc-50 to-white px-4 py-2 dark:border-zinc-800/50 dark:from-zinc-900 dark:to-zinc-900">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                <span className="font-medium">Try:</span> &ldquo;wireless headphones under $200&rdquo; or &ldquo;best laptop for work&rdquo;
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
