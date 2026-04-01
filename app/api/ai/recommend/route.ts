import { NextRequest, NextResponse } from "next/server";
import { generateRecommendations, getUserProfile } from "@/lib/ai/engine";
import { products } from "@/data/products";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sessionId = searchParams.get("sessionId");
  const userId = searchParams.get("userId");
  const limit = parseInt(searchParams.get("limit") || "4");

  if (!sessionId) {
    return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
  }

  const profile = getUserProfile(sessionId);
  const recommendations = generateRecommendations(products, profile, limit);

  const recommendedProducts = recommendations
    .map((rec) => {
      const product = products.find((p) => p.id === rec.productId);
      if (!product) return null;
      return {
        ...product,
        recommendationReason: rec.reason,
        recommendationScore: rec.score,
      };
    })
    .filter(Boolean);

  return NextResponse.json({
    sessionId,
    recommendations: recommendedProducts,
    userProfile: {
      viewedCategories: Object.keys(profile.viewedCategories),
      priceRange: profile.priceRange,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, userId, event } = body;

    if (!sessionId || !event) {
      return NextResponse.json(
        { error: "sessionId and event are required" },
        { status: 400 }
      );
    }

    // In production, you would store this in a database
    // For now, we rely on client-side localStorage tracking
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to process event" },
      { status: 500 }
    );
  }
}
