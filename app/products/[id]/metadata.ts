import type { Metadata } from "next";
import { products } from "@/data/products";
import { formatPrice } from "@/lib/utils";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = products.find((p) => p.id === id);

  if (!product) {
    return {
      title: "Product Not Found",
      description: "The product you're looking for doesn't exist.",
    };
  }

  const productImage = Array.isArray(product.images) ? product.images[0] : product.images;

  return {
    title: product.name,
    description: product.description,
    keywords: [
      product.name,
      product.category,
      ...(product.features || []),
      "premium electronics",
      "technology",
    ],
    openGraph: {
      title: `${product.name} | Lumina`,
      description: product.description,
      type: "website",
      images: [
        {
          url: productImage,
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | Lumina`,
      description: `${product.description} ${formatPrice(product.price)}`,
      images: [productImage],
    },
  };
}
