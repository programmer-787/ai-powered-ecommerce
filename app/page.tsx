"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/products/ProductCard";
import { AIRecommendedProducts } from "@/components/ai/AIRecommendedProducts";
import { AISearchBar } from "@/components/ai/AISearchBar";
import { products } from "@/data/products";
import { StaggerContainer, StaggerItem, FadeIn } from "@/components/ui/FadeIn";

export default function HomePage() {
  const featuredProducts = products.slice(0, 4);
  const heroRef = useRef<HTMLDivElement>(null);

  return (
    <div className="overflow-hidden">
      {/* Animated Background Gradient */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-indigo-950" />
      <div className="fixed inset-0 -z-10 opacity-30">
        <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl" />
        <div className="absolute top-1/4 right-1/4 h-96 w-96 rounded-full bg-purple-400/20 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 h-96 w-96 rounded-full bg-pink-400/20 blur-3xl" />
      </div>

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-gradient-to-b from-transparent via-zinc-50/50 to-transparent dark:via-zinc-900/50 sm:py-32"
      >
        {/* Floating Orbs */}
        <motion.div
          className="absolute top-20 left-10 h-32 w-32 rounded-full bg-gradient-to-br from-indigo-400/30 to-purple-400/30 blur-2xl"
          animate={{
            y: [0, -20, 0],
            x: [0, 10, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 h-40 w-40 rounded-full bg-gradient-to-br from-purple-400/30 to-pink-400/30 blur-2xl"
          animate={{
            y: [0, 20, 0],
            x: [0, -10, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div className="mx-auto max-w-7xl px-6 pt-24">
          <div className="flex flex-col items-center text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200/50 bg-white/50 px-4 py-2 backdrop-blur-sm dark:border-indigo-800/50 dark:bg-zinc-900/50"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-500" />
              </span>
              <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                New Collection 2025
              </span>
            </motion.div>

            {/* Heading */}
            <motion.h1
              className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-5xl lg:text-7xl"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              Technology that{" "}
              <span className="gradient-text-animated">elevates</span> your life
            </motion.h1>

            {/* Subheading */}
            <motion.p
              className="mt-6 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              Discover our curated collection of premium tech essentials.
              Designed for those who appreciate the perfect blend of form and function.
            </motion.p>

            {/* AI Search Bar */}
            <motion.div
              className="mt-10 w-full max-w-2xl"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <AISearchBar />
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              className="mt-8 flex flex-wrap justify-center gap-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Link href="/products">
                <Button
                  size="lg"
                  variant="gradient"
                  className="shadow-xl shadow-purple-500/25"
                  rightIcon={
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  }
                >
                  Shop Now
                </Button>
              </Link>
              <Link href="/products?sort=new">
                <Button
                  size="lg"
                  variant="outline"
                  className="backdrop-blur-sm"
                >
                  New Arrivals
                </Button>
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              className="mt-16 grid grid-cols-3 gap-8 sm:gap-16"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              {[
                { value: "50K+", label: "Happy Customers" },
                { value: "1000+", label: "Premium Products" },
                { value: "99%", label: "Satisfaction Rate" },
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  className="text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                >
                  <div className="text-3xl font-bold gradient-text sm:text-4xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* AI Recommendations - Personalized */}
      <AIRecommendedProducts />

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
        <StaggerContainer staggerDelay={0.1}>
          <div className="flex items-end justify-between">
            <StaggerItem direction="up">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
                  Featured Products
                </h2>
                <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
                  Handpicked selections from our premium collection.
                </p>
              </div>
            </StaggerItem>
            <StaggerItem direction="up">
              <Link href="/products">
                <Button variant="ghost" className="group">
                  View all
                  <motion.span
                    className="inline-block"
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    →
                  </motion.span>
                </Button>
              </Link>
            </StaggerItem>
          </div>
        </StaggerContainer>

        <motion.div
          className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {featuredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </motion.div>
      </section>

      {/* Categories Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-zinc-900 via-zinc-800 to-zinc-900 py-24 sm:py-32">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute -top-1/2 -left-1/4 h-full w-full rounded-full bg-indigo-500/10 blur-3xl"
            animate={{
              x: [0, 50, 0],
              y: [0, 30, 0],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute -bottom-1/2 -right-1/4 h-full w-full rounded-full bg-purple-500/10 blur-3xl"
            animate={{
              x: [0, -50, 0],
              y: [0, -30, 0],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <FadeIn direction="up">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Shop by Category
            </h2>
          </FadeIn>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                name: "Audio",
                image:
                  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
                href: "/products?category=audio",
                color: "from-indigo-500 to-purple-500",
              },
              {
                name: "Wearables",
                image:
                  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
                href: "/products?category=wearables",
                color: "from-purple-500 to-pink-500",
              },
              {
                name: "Computers",
                image:
                  "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80",
                href: "/products?category=computers",
                color: "from-pink-500 to-rose-500",
              },
            ].map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8, scale: 1.02 }}
              >
                <Link
                  href={category.href}
                  className="group relative block overflow-hidden rounded-3xl"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <motion.div
                      className="relative h-full w-full"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.6 }}
                    >
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    </motion.div>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <motion.div
                    className="absolute bottom-0 left-0 p-6"
                    initial={{ y: 20 }}
                    whileInView={{ y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${category.color} px-3 py-1 text-xs font-medium text-white mb-3`}>
                      <span>Explore</span>
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-white">
                      {category.name}
                    </h3>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
        <StaggerContainer staggerDelay={0.15}>
          <div className="text-center">
            <StaggerItem direction="up">
              <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
                Why Choose{" "}
                <span className="gradient-text">Lumina</span>?
              </h2>
              <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
                We&apos;re committed to delivering excellence in every aspect.
              </p>
            </StaggerItem>
          </div>

          <div className="mt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                  />
                ),
                title: "Premium Quality",
                description:
                  "Every product is carefully selected to meet our high standards of excellence.",
                gradient: "from-emerald-400 to-cyan-400",
              },
              {
                icon: (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                  />
                ),
                title: "Free Shipping",
                description:
                  "Complimentary express shipping on all orders over $100, worldwide.",
                gradient: "from-blue-400 to-indigo-400",
              },
              {
                icon: (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                ),
                title: "2 Year Warranty",
                description:
                  "Extended warranty coverage for complete peace of mind.",
                gradient: "from-purple-400 to-pink-400",
              },
            ].map((feature) => (
              <StaggerItem key={feature.title} direction="up" distance={30}>
                <motion.div
                  className="group relative rounded-3xl bg-gradient-to-b from-zinc-50 to-white p-8 text-center shadow-lg transition-shadow hover:shadow-xl dark:from-zinc-900 dark:to-zinc-900/50"
                  whileHover={{ y: -8 }}
                >
                  <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative">
                    <motion.div
                      className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.gradient} shadow-lg`}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 400 }}
                    >
                      <svg
                        className="h-8 w-8 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        {feature.icon}
                      </svg>
                    </motion.div>
                    <h3 className="mt-6 text-xl font-bold text-zinc-900 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>
      </section>

      {/* Newsletter Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        
        <div className="relative mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
          <motion.div
            className="mx-auto max-w-2xl text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Stay in the Loop
            </h2>
            <p className="mt-4 text-lg text-white/80">
              Subscribe to our newsletter for exclusive offers, early access to new products, and tech insights.
            </p>
            
            <motion.form
              className="mt-10 flex flex-col gap-4 sm:flex-row"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 rounded-full border-0 bg-white/10 px-6 py-4 text-white placeholder:text-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <Button
                type="submit"
                variant="secondary"
                size="lg"
                className="rounded-full bg-white text-indigo-600 hover:bg-zinc-100"
              >
                Subscribe
              </Button>
            </motion.form>
            
            <p className="mt-4 text-sm text-white/60">
              No spam, unsubscribe anytime.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
