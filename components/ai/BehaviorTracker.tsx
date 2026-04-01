"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { generateSessionId, trackBehavior, updateUserProfile, getUserProfile } from "@/lib/ai/engine";

export function BehaviorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const sessionId = generateSessionId();
    
    // Track page views for product pages
    const productMatch = pathname.match(/^\/products\/([a-zA-Z0-9]+)$/);
    if (productMatch) {
      const productId = productMatch[1];
      
      trackBehavior({
        sessionId,
        type: "view",
        productId,
        timestamp: new Date().toISOString(),
      });

      // Update user profile
      const profile = getUserProfile(sessionId);
      const updatedViewedProducts = [
        productId,
        ...profile.viewedProducts.filter((id) => id !== productId),
      ].slice(0, 20);
      
      updateUserProfile(sessionId, {
        viewedProducts: updatedViewedProducts,
      });
    }

    // Track search page visits
    if (pathname === "/products") {
      const urlParams = new URLSearchParams(window.location.search);
      const searchQuery = urlParams.get("q");
      if (searchQuery) {
        trackBehavior({
          sessionId,
          type: "search",
          searchQuery,
          timestamp: new Date().toISOString(),
        });

        const profile = getUserProfile(sessionId);
        updateUserProfile(sessionId, {
          searchHistory: [searchQuery, ...profile.searchHistory].slice(0, 20),
        });
      }
    }
  }, [pathname]);

  return null;
}
