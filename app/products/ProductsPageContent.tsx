"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/products/ProductCard";
import { Button } from "@/components/ui/Button";
import { ImageSearch } from "@/components/ai/ImageSearch";
import { products } from "@/data/products";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "new", label: "Newest" },
];

const priceRanges = [
  { label: "Any Price", min: 0, max: Infinity },
  { label: "Under $100", min: 0, max: 100 },
  { label: "$100 - $250", min: 100, max: 250 },
  { label: "$250 - $500", min: 250, max: 500 },
  { label: "$500+", min: 500, max: Infinity },
];

export default function ProductsPageContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const sortParam = searchParams.get("sort");

  const [selectedCategory, setSelectedCategory] = useState(categoryParam || "all");
  const [sortBy, setSortBy] = useState(sortParam || "featured");
  const [selectedPriceRange, setSelectedPriceRange] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);

  const categories = ["all", ...Array.from(new Set(products.map((p) => p.category)))];

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...products];

    // Filter by category
    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Filter by price range
    const priceRange = priceRanges[selectedPriceRange];
    if (priceRange && priceRange.min !== 0 && priceRange.max !== Infinity) {
      result = result.filter((p) => p.price >= priceRange.min && p.price <= priceRange.max);
    } else if (priceRange && priceRange.min === 0 && priceRange.max !== Infinity) {
      result = result.filter((p) => p.price <= priceRange.max);
    } else if (priceRange && priceRange.min !== 0 && priceRange.max === Infinity) {
      result = result.filter((p) => p.price >= priceRange.min);
    }

    // Filter by stock
    if (inStockOnly) {
      result = result.filter((p) => p.inStock);
    }

    // Sort
    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "new":
        result.reverse();
        break;
    }

    return result;
  }, [selectedCategory, sortBy, selectedPriceRange, inStockOnly]);

  const activeFiltersCount = [
    selectedCategory !== "all",
    selectedPriceRange !== 0,
    inStockOnly,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSelectedCategory("all");
    setSortBy("featured");
    setSelectedPriceRange(0);
    setInStockOnly(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-8 dark:border-zinc-800">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
              All Products
            </h1>
            <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
              Discover our complete collection of premium technology products.
            </p>
          </div>
          
          {/* AI Image Search */}
          <ImageSearch products={products} />
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-16 z-30 border-b border-zinc-200 bg-white/80 py-4 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="flex flex-col gap-4">
          {/* Top row: Categories and Sort */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Categories */}
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "primary" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category === "all" ? "All" : category}
                </Button>
              ))}
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Bottom row: Price range and filters */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Price Range */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Price:</span>
              {priceRanges.map((range, index) => (
                <Button
                  key={range.label}
                  variant={selectedPriceRange === index ? "primary" : "outline"}
                  size="sm"
                  onClick={() => setSelectedPriceRange(index)}
                >
                  {range.label}
                </Button>
              ))}
            </div>

            {/* In Stock Toggle */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-900"
              />
              <span className="text-sm text-zinc-600 dark:text-zinc-400">In Stock Only</span>
            </label>
          </div>

          {/* Active filters bar */}
          {activeFiltersCount > 0 && (
            <div className="flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  {activeFiltersCount} filter{activeFiltersCount > 1 ? "s" : ""} active
                </span>
                <button
                  onClick={clearFilters}
                  className="text-sm font-medium text-zinc-900 underline-offset-2 hover:underline dark:text-white"
                >
                  Clear all
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product Grid */}
      <div className="mt-8">
        {filteredAndSortedProducts.length > 0 ? (
          <>
            <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
              Showing {filteredAndSortedProducts.length} of {products.length} products
            </p>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredAndSortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="mb-4 rounded-full bg-zinc-100 p-6 dark:bg-zinc-900">
              <svg
                className="h-12 w-12 text-zinc-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-zinc-900 dark:text-white">
              No products found
            </h3>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Try adjusting your filters or search criteria.
            </p>
            <Button variant="outline" className="mt-6" onClick={clearFilters}>
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
