"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { generateProductDescription, enhanceExistingDescription } from "@/lib/ai/descriptionGenerator";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface DescriptionGeneratorProps {
  productName?: string;
  category?: string;
  features?: string[];
  price?: number;
  existingDescription?: string;
  onDescriptionGenerated?: (description: string) => void;
}

export function DescriptionGenerator({
  productName = "",
  category = "",
  features = [],
  price = 0,
  existingDescription = "",
  onDescriptionGenerated,
}: DescriptionGeneratorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTone, setSelectedTone] = useState<"professional" | "casual" | "luxury" | "technical" | "friendly">("professional");
  const [selectedLength, setSelectedLength] = useState<"short" | "medium" | "long">("medium");
  const [generatedContent, setGeneratedContent] = useState<{
    description: string;
    highlights: string[];
  } | null>(null);

  const handleGenerate = async () => {
    if (!productName && !existingDescription) return;

    setIsGenerating(true);
    
    // Simulate AI generation delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    let description: string;
    let highlights: string[] = [];

    if (existingDescription && !productName) {
      // Enhance existing description
      description = enhanceExistingDescription(existingDescription, "Product", features, selectedTone);
    } else {
      // Generate new description
      const result = generateProductDescription(productName, category, features, price, {
        tone: selectedTone,
        length: selectedLength,
        focus: "both",
        includeSEO: true,
      });

      description = selectedLength === "short" ? result.short : selectedLength === "medium" ? result.medium : result.long;
      highlights = result.highlights;
    }

    setGeneratedContent({ description, highlights });
    onDescriptionGenerated?.(description);
    setIsGenerating(false);
  };

  const handleCopyToClipboard = () => {
    if (generatedContent?.description) {
      navigator.clipboard.writeText(generatedContent.description);
    }
  };

  const tones = [
    { value: "professional", label: "Professional", icon: "💼" },
    { value: "casual", label: "Casual", icon: "😊" },
    { value: "luxury", label: "Luxury", icon: "✨" },
    { value: "technical", label: "Technical", icon: "⚙️" },
    { value: "friendly", label: "Friendly", icon: "🤗" },
  ] as const;

  const lengths = [
    { value: "short", label: "Short", desc: "1-2 sentences" },
    { value: "medium", label: "Medium", desc: "2-3 sentences" },
    { value: "long", label: "Long", desc: "Full paragraph" },
  ] as const;

  return (
    <div className="w-full">
      {/* Toggle Button */}
      {!isOpen && (
        <motion.button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-medium shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/30 transition-shadow"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          AI Description Generator
        </motion.button>
      )}

      {/* Generator Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card variant="gradient" className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500">
                    <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-zinc-900 dark:text-white">AI Description Generator</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Generate compelling product descriptions</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-full hover:bg-white/20 transition-colors"
                >
                  <svg className="h-4 w-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Input Summary */}
              {(productName || category || features.length > 0) && (
                <div className="mb-6 p-4 bg-white/50 dark:bg-zinc-900/50 rounded-xl">
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">Using product details:</p>
                  <div className="flex flex-wrap gap-2">
                    {productName && (
                      <span className="px-3 py-1 text-sm rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
                        {productName}
                      </span>
                    )}
                    {category && (
                      <span className="px-3 py-1 text-sm rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300">
                        {category}
                      </span>
                    )}
                    {features.slice(0, 3).map((feature) => (
                      <span key={feature} className="px-3 py-1 text-sm rounded-full bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-300">
                        {feature}
                      </span>
                    ))}
                    {features.length > 3 && (
                      <span className="px-3 py-1 text-sm rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                        +{features.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Tone Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
                  Tone
                </label>
                <div className="flex flex-wrap gap-2">
                  {tones.map((tone) => (
                    <button
                      key={tone.value}
                      onClick={() => setSelectedTone(tone.value)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedTone === tone.value
                          ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg"
                          : "bg-white/50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800"
                      }`}
                    >
                      <span className="mr-1">{tone.icon}</span>
                      {tone.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Length Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
                  Length
                </label>
                <div className="flex gap-2">
                  {lengths.map((length) => (
                    <button
                      key={length.value}
                      onClick={() => setSelectedLength(length.value)}
                      className={`flex-1 px-4 py-3 rounded-xl text-sm transition-all ${
                        selectedLength === length.value
                          ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg"
                          : "bg-white/50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800"
                      }`}
                    >
                      <div className="font-medium">{length.label}</div>
                      <div className="text-xs opacity-70">{length.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || (!productName && !existingDescription)}
                variant="gradient"
                fullWidth
                size="lg"
                className="mb-6"
              >
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Generating...
                  </span>
                ) : (
                  "Generate Description"
                )}
              </Button>

              {/* Generated Content */}
              <AnimatePresence>
                {generatedContent && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Generated Description</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyToClipboard}
                        className="text-xs"
                      >
                        <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Copy
                      </Button>
                    </div>
                    
                    <div className="p-4 bg-white/80 dark:bg-zinc-900/80 rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <p className="text-sm text-zinc-900 dark:text-white leading-relaxed">
                        {generatedContent.description}
                      </p>
                    </div>

                    {generatedContent.highlights.length > 0 && (
                      <div>
                        <h5 className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">Key Highlights</h5>
                        <ul className="space-y-1">
                          {generatedContent.highlights.map((highlight, index) => (
                            <motion.li
                              key={index}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.1 }}
                              className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400"
                            >
                              <svg className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              {highlight.replace("• ", "")}
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
