"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import { useEffect, useRef } from "react";

export function CartSidebar() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, totalPrice } = useCart();
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) closeCart();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, closeCart]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (isOpen && sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
        closeCart();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, closeCart]);

  const shipping = totalPrice > 100 ? 0 : 9.99;
  const tax = totalPrice * 0.08;
  const total = totalPrice + shipping + tax;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={closeCart}
            aria-hidden="true"
          />

          {/* Sidebar */}
          <motion.div
            ref={sidebarRef}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-hidden bg-gradient-to-b from-white to-zinc-50 shadow-2xl dark:from-zinc-950 dark:to-zinc-900"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
          >
            <div className="flex h-full flex-col">
              {/* Header */}
              <motion.div
                className="relative flex items-center justify-between border-b border-zinc-200/50 bg-white/80 px-6 py-4 backdrop-blur-xl dark:border-zinc-800/50 dark:bg-zinc-950/80"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
                    Shopping Cart
                  </h2>
                  <motion.p
                    className="text-sm text-zinc-500 dark:text-zinc-400"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </motion.p>
                </div>
                <motion.button
                  onClick={closeCart}
                  className="rounded-full p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label="Close cart"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </motion.button>
              </motion.div>

              {/* Cart Items */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                {items.length === 0 ? (
                  <motion.div
                    className="flex h-full flex-col items-center justify-center text-center"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <motion.div
                      className="mb-4 rounded-full bg-gradient-to-br from-zinc-100 to-zinc-50 p-6 dark:from-zinc-900 dark:to-zinc-800"
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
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
                          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                        />
                      </svg>
                    </motion.div>
                    <h3 className="text-lg font-medium text-zinc-900 dark:text-white">Your cart is empty</h3>
                    <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                      Looks like you haven&apos;t added anything yet.
                    </p>
                    <Link href="/products" onClick={closeCart}>
                      <Button className="mt-6" variant="gradient">
                        Start Shopping
                      </Button>
                    </Link>
                  </motion.div>
                ) : (
                  <motion.ul
                    className="space-y-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <AnimatePresence mode="popLayout">
                      {items.map((item, index) => (
                        <motion.li
                          key={item.productId}
                          layout
                          initial={{ opacity: 0, x: 50 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -50, scale: 0.9 }}
                          transition={{ duration: 0.3, delay: index * 0.05 }}
                          className="group flex gap-4 overflow-hidden rounded-xl border border-zinc-200/50 bg-white/50 p-4 backdrop-blur-sm transition-all hover:border-indigo-200 hover:shadow-lg dark:border-zinc-800/50 dark:bg-zinc-900/50 dark:hover:border-indigo-800"
                        >
                          <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-zinc-100 to-zinc-50 dark:from-zinc-800 dark:to-zinc-700">
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              className="object-cover transition-transform duration-500 group-hover:scale-110"
                              sizes="96px"
                            />
                          </div>
                          <div className="flex flex-1 flex-col">
                            <div className="flex justify-between">
                              <h3 className="flex-1 font-medium text-zinc-900 dark:text-white line-clamp-2">
                                {item.name}
                              </h3>
                              <motion.button
                                onClick={() => removeItem(item.productId)}
                                className="ml-2 text-zinc-400 transition-colors hover:text-red-500"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                aria-label={`Remove ${item.name} from cart`}
                              >
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </motion.button>
                            </div>
                            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                              {formatPrice(item.price)}
                            </p>
                            <div className="mt-auto flex items-center gap-3">
                              <motion.div
                                className="flex items-center rounded-full border border-zinc-300 dark:border-zinc-700"
                                whileHover={{ scale: 1.05 }}
                              >
                                <motion.button
                                  onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1))}
                                  className="flex h-8 w-8 items-center justify-center rounded-l-full text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                                  whileTap={{ scale: 0.9 }}
                                  aria-label="Decrease quantity"
                                >
                                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                  </svg>
                                </motion.button>
                                <motion.span
                                  className="w-8 text-center text-sm font-medium text-zinc-900 dark:text-white"
                                  key={item.quantity}
                                  initial={{ scale: 1.2 }}
                                  animate={{ scale: 1 }}
                                >
                                  {item.quantity}
                                </motion.span>
                                <motion.button
                                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                  className="flex h-8 w-8 items-center justify-center rounded-r-full text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                                  whileTap={{ scale: 0.9 }}
                                  aria-label="Increase quantity"
                                >
                                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                  </svg>
                                </motion.button>
                              </motion.div>
                              <span className="ml-auto font-semibold text-zinc-900 dark:text-white">
                                {formatPrice(item.price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </motion.ul>
                )}
              </div>

              {/* Footer */}
              {items.length > 0 && (
                <motion.div
                  className="border-t border-zinc-200/50 bg-gradient-to-b from-zinc-50 to-white px-6 py-6 dark:border-zinc-800/50 dark:from-zinc-900 dark:to-zinc-950"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="space-y-3">
                    {[
                      { label: "Subtotal", value: formatPrice(totalPrice) },
                      { label: "Shipping", value: shipping === 0 ? "Free" : formatPrice(shipping) },
                      { label: "Tax", value: formatPrice(tax) },
                    ].map((item, index) => (
                      <motion.div
                        key={item.label}
                        className="flex justify-between text-sm text-zinc-600 dark:text-zinc-400"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + index * 0.1 }}
                      >
                        <span>{item.label}</span>
                        <span className="font-medium">{item.value}</span>
                      </motion.div>
                    ))}
                    <motion.div
                      className="flex justify-between border-t border-zinc-200/50 pt-3 text-base font-semibold text-zinc-900 dark:border-zinc-700/50 dark:text-white"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 }}
                    >
                      <span>Total</span>
                      <span className="gradient-text">{formatPrice(total)}</span>
                    </motion.div>
                  </div>
                  <Link href="/checkout" onClick={closeCart}>
                    <Button
                      fullWidth
                      size="lg"
                      variant="gradient"
                      className="mt-6 shadow-xl shadow-purple-500/25"
                      rightIcon={
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      }
                    >
                      Proceed to Checkout
                    </Button>
                  </Link>
                  <motion.p
                    className="mt-4 flex items-center justify-center gap-1 text-xs text-zinc-500 dark:text-zinc-400"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  >
                    <svg className="h-4 w-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Free shipping on orders over $100
                  </motion.p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
