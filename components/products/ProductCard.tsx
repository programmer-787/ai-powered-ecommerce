"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent, CardBadge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: Array.isArray(product.images) ? product.images[0] : product.images,
    });
  };

  const productImage = Array.isArray(product.images) ? product.images[0] : product.images;
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
      whileHover={{ y: -8 }}
      className="h-full"
    >
      <Card variant="elevated" hover="none" className="group h-full overflow-hidden">
        <Link href={`/products/${product.id}`} className="block h-full">
          {/* Image Container */}
          <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-zinc-100 to-zinc-50 dark:from-zinc-800 dark:to-zinc-900">
            <motion.div
              className="absolute inset-0 z-10"
              initial={{ opacity: 0 }}
              whileHover={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </motion.div>
            
            <motion.div
              className="relative h-full w-full"
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <Image
                src={productImage}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                priority={index < 4}
              />
            </motion.div>

            {/* Badges */}
            <div className="absolute left-3 top-3 z-20 flex flex-col gap-2">
              {!product.inStock && (
                <CardBadge variant="error">Out of Stock</CardBadge>
              )}
              {hasDiscount && product.originalPrice && (
                <CardBadge variant="gradient">
                  Save {formatPrice(product.originalPrice - product.price)}
                </CardBadge>
              )}
            </div>

            {/* Quick Add Button - Shows on Hover */}
            <motion.div
              className="absolute bottom-3 left-3 right-3 z-20"
              initial={{ opacity: 0, y: 20 }}
              whileHover={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Button
                variant="glass"
                size="sm"
                fullWidth
                disabled={!product.inStock}
                onClick={handleAddToCart}
                className="backdrop-blur-xl bg-white/90 text-zinc-900 hover:bg-white dark:bg-zinc-900/90 dark:text-white dark:hover:bg-zinc-900 border border-white/30"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
                Add to Cart
              </Button>
            </motion.div>
          </div>

          {/* Content */}
          <CardContent className="space-y-3 pt-4">
            <div>
              <motion.p
                className="text-xs font-medium uppercase tracking-wider text-indigo-500 dark:text-indigo-400"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                {product.category}
              </motion.p>
              <motion.h3
                className="mt-1 line-clamp-2 font-semibold text-zinc-900 dark:text-white"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.25 }}
              >
                {product.name}
              </motion.h3>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <motion.span
                  className="text-lg font-bold text-zinc-900 dark:text-white"
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 }}
                >
                  {formatPrice(product.price)}
                </motion.span>
                {hasDiscount && product.originalPrice && (
                  <motion.span
                    className="text-sm text-zinc-400 line-through"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.35 }}
                  >
                    {formatPrice(product.originalPrice)}
                  </motion.span>
                )}
              </div>
              
              <motion.div
                className="flex items-center gap-1"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.35 }}
              >
                <svg className="h-4 w-4 fill-amber-400" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  {product.rating}
                </span>
              </motion.div>
            </div>
          </CardContent>
        </Link>
      </Card>
    </motion.div>
  );
}
