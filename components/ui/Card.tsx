"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export interface CardProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  variant?: "default" | "elevated" | "bordered" | "glass" | "gradient";
  hover?: "lift" | "glow" | "scale" | "none";
}

export function Card({
  children,
  variant = "default",
  hover = "lift",
  className,
  ...props
}: CardProps) {
  const baseStyles = "rounded-2xl transition-all duration-300 relative overflow-hidden";

  const variantStyles = {
    default: "bg-white dark:bg-zinc-900",
    elevated:
      "bg-white dark:bg-zinc-900 shadow-premium hover:shadow-premium-lg",
    bordered:
      "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800",
    glass:
      "glass-card dark:glass-card-dark border border-white/20 dark:border-white/10",
    gradient:
      "bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 dark:from-indigo-500/20 dark:via-purple-500/20 dark:to-pink-500/20 border border-indigo-500/20",
  };

  const hoverEffects = {
    lift: "hover:-translate-y-1",
    glow: "hover:shadow-glow",
    scale: "hover:scale-[1.02]",
    none: "",
  };

  return (
    <motion.div
      className={cn(baseStyles, variantStyles[variant], hoverEffects[hover], className)}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      whileHover={
        hover !== "none"
          ? {
              y: hover === "lift" ? -4 : 0,
              scale: hover === "scale" ? 1.02 : 1,
              transition: { duration: 0.3, ease: [0.34, 1.56, 0.64, 1] },
            }
          : undefined
      }
      {...props}
    >
      {children}
      
      {/* Gradient border effect for gradient variant */}
      {variant === "gradient" && (
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      )}
    </motion.div>
  );
}

export function CardHeader({
  children,
  className,
  ...props
}: HTMLMotionProps<"div">) {
  return (
    <motion.div
      className={cn("px-6 pt-6", className)}
      initial={{ opacity: 0, y: -10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay: 0.1 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function CardContent({
  children,
  className,
  ...props
}: HTMLMotionProps<"div">) {
  return (
    <motion.div
      className={cn("px-6 pb-6", className)}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay: 0.2 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function CardFooter({
  children,
  className,
  ...props
}: HTMLMotionProps<"div">) {
  return (
    <motion.div
      className={cn("px-6 pt-0 pb-6 flex items-center gap-4", className)}
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay: 0.3 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function CardImage({
  src,
  alt,
  className,
  overlay = true,
}: {
  src: string;
  alt: string;
  className?: string;
  overlay?: boolean;
}) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <motion.img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        initial={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      />
      {overlay && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      )}
    </div>
  );
}

export function CardBadge({
  children,
  variant = "default",
  className,
}: {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "error" | "gradient";
  className?: string;
}) {
  const variantStyles = {
    default: "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900",
    success: "bg-emerald-500 text-white",
    warning: "bg-amber-500 text-white",
    error: "bg-red-500 text-white",
    gradient: "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white",
  };

  return (
    <motion.span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-xs font-medium",
        variantStyles[variant],
        className
      )}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2, type: "spring", stiffness: 500 }}
    >
      {children}
    </motion.span>
  );
}
