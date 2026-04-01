import { NextRequest, NextResponse } from "next/server";
import { parseSearchQuery, generateRecommendations, getUserProfile } from "@/lib/ai/engine";
import { products } from "@/data/products";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q");
  const sessionId = searchParams.get("sessionId") || "anonymous";

  if (!query) {
    return NextResponse.json({ error: "Query parameter 'q' is required" }, { status: 400 });
  }

  const parsedQuery = parseSearchQuery(query);
  
  // Filter products based on parsed query
  let filteredProducts = products.filter((p) => p.inStock);

  if (parsedQuery.parsedQuery.category) {
    filteredProducts = filteredProducts.filter(
      (p) => p.category.toLowerCase() === parsedQuery.parsedQuery.category!.toLowerCase()
    );
  }

  if (parsedQuery.parsedQuery.minPrice !== undefined) {
    filteredProducts = filteredProducts.filter((p) => p.price >= parsedQuery.parsedQuery.minPrice!);
  }

  if (parsedQuery.parsedQuery.maxPrice !== undefined) {
    filteredProducts = filteredProducts.filter((p) => p.price <= parsedQuery.parsedQuery.maxPrice!);
  }

  if (parsedQuery.parsedQuery.keywords && parsedQuery.parsedQuery.keywords.length > 0) {
    const keywords = parsedQuery.parsedQuery.keywords;
    filteredProducts = filteredProducts.filter((p) => {
      const searchText = `${p.name} ${p.description} ${p.category} ${(p.features || []).join(" ")}`.toLowerCase();
      return keywords.some((kw) => searchText.includes(kw));
    });
  }

  // Sort by relevance (rating and review count)
  filteredProducts.sort((a, b) => {
    const scoreA = a.rating * Math.log(a.reviewCount + 1);
    const scoreB = b.rating * Math.log(b.reviewCount + 1);
    return scoreB - scoreA;
  });

  return NextResponse.json({
    originalQuery: query,
    parsedQuery: parsedQuery.parsedQuery,
    suggestedFilters: parsedQuery.suggestedFilters,
    results: filteredProducts.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      category: p.category,
      rating: p.rating,
      image: p.images[0],
      inStock: p.inStock,
    })),
    totalResults: filteredProducts.length,
  });
}
