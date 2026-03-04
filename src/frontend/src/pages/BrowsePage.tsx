import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Code,
  Music,
  Package,
  Palette,
  Search,
  Shield,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { useApprovedProducts } from "../hooks/useQueries";
import { formatINR } from "../utils/format";

const CATEGORIES = [
  { id: "all", label: "All Products", icon: Package },
  { id: "Software", label: "Software", icon: Code },
  { id: "eBooks", label: "eBooks", icon: BookOpen },
  { id: "Design", label: "Design", icon: Palette },
  { id: "Music", label: "Music", icon: Music },
  { id: "Other", label: "Other", icon: Zap },
];

const SAMPLE_PRODUCTS = [
  {
    id: "sample-1",
    name: "ProDesign UI Kit",
    description:
      "Complete Figma design system with 400+ components, dark/light mode, and full customization support. Used by 1,200+ designers worldwide.",
    category: "Design",
    price: BigInt(4_500_000_000),
    status: "approved" as const,
    sellerId: { toString: () => "sample" } as any,
    createdAt: BigInt(0),
    fileKey: "",
  },
  {
    id: "sample-2",
    name: "The Indie Hacker's Playbook",
    description:
      "A comprehensive guide to building profitable digital products from zero to $10k MRR. Includes templates, case studies, and worksheets.",
    category: "eBooks",
    price: BigInt(1_200_000_000),
    status: "approved" as const,
    sellerId: { toString: () => "sample" } as any,
    createdAt: BigInt(0),
    fileKey: "",
  },
  {
    id: "sample-3",
    name: "Velocity — Cinematic SFX Pack",
    description:
      "200 high-quality sound effects for film, trailers, and social media. WAV + MP3 formats. Royalty-free license included.",
    category: "Music",
    price: BigInt(2_800_000_000),
    status: "approved" as const,
    sellerId: { toString: () => "sample" } as any,
    createdAt: BigInt(0),
    fileKey: "",
  },
  {
    id: "sample-4",
    name: "Nexus Analytics Dashboard",
    description:
      "React + TypeScript dashboard template with 30+ chart types, real-time data visualization, and a clean dark theme.",
    category: "Software",
    price: BigInt(7_000_000_000),
    status: "approved" as const,
    sellerId: { toString: () => "sample" } as any,
    createdAt: BigInt(0),
    fileKey: "",
  },
  {
    id: "sample-5",
    name: "Brand Identity Blueprint",
    description:
      "Step-by-step workbook to define your brand's voice, visual identity, and market positioning. 120 pages of strategic frameworks.",
    category: "eBooks",
    price: BigInt(900_000_000),
    status: "approved" as const,
    sellerId: { toString: () => "sample" } as any,
    createdAt: BigInt(0),
    fileKey: "",
  },
  {
    id: "sample-6",
    name: "MotionKit — Lottie Animation Pack",
    description:
      "85 premium Lottie animations for mobile and web apps. Covers loading states, onboarding flows, and success screens.",
    category: "Design",
    price: BigInt(3_200_000_000),
    status: "approved" as const,
    sellerId: { toString: () => "sample" } as any,
    createdAt: BigInt(0),
    fileKey: "",
  },
];

function getCategoryIcon(category: string) {
  switch (category) {
    case "Software":
      return Code;
    case "eBooks":
      return BookOpen;
    case "Design":
      return Palette;
    case "Music":
      return Music;
    default:
      return Package;
  }
}

function getCategoryColor(category: string): string {
  switch (category) {
    case "Software":
      return "bg-chart-3/10 text-chart-3 border-chart-3/20";
    case "eBooks":
      return "bg-chart-2/10 text-chart-2 border-chart-2/20";
    case "Design":
      return "bg-chart-4/10 text-chart-4 border-chart-4/20";
    case "Music":
      return "bg-chart-1/10 text-chart-1 border-chart-1/20";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

export default function BrowsePage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const { data: fetchedProducts, isLoading } = useApprovedProducts();

  // Use fetched products if available and non-empty, else show sample
  const products = useMemo(() => {
    const data =
      fetchedProducts && fetchedProducts.length > 0
        ? fetchedProducts
        : SAMPLE_PRODUCTS;
    return data.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        activeCategory === "all" || p.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [fetchedProducts, search, activeCategory]);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32">
        <div className="absolute inset-0 mesh-bg" />
        <div
          className="absolute top-20 right-0 w-96 h-96 rounded-full opacity-5"
          style={{
            background:
              "radial-gradient(circle, oklch(0.75 0.18 72), transparent)",
          }}
        />
        <div
          className="absolute bottom-0 left-20 w-64 h-64 rounded-full opacity-5"
          style={{
            background:
              "radial-gradient(circle, oklch(0.6 0.18 230), transparent)",
          }}
        />

        <div className="container mx-auto px-4 sm:px-6 relative">
          <motion.div
            className="max-w-3xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-6">
              <Zap className="w-3 h-3" />
              India's Digital Marketplace
            </div>
            <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl text-foreground leading-[1.05] mb-6">
              The Future of{" "}
              <span className="text-gradient-gold">Digital Commerce</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-xl leading-relaxed mb-8">
              Buy and sell digital products — software, ebooks, designs, music
              and more. Creators keep 80% of every sale.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/become-seller" data-ocid="hero.become-seller.link">
                <Button
                  data-ocid="hero.become-seller.button"
                  size="lg"
                  className="gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90 h-12 px-6"
                >
                  Start Selling <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <span>80% revenue share</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4 text-primary" />
                  <span>Decentralized & secure</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Browse Section */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6">
          {/* Search & Filter */}
          <div className="mb-8 space-y-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                data-ocid="browse.search_input"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-secondary border-border h-11"
              />
            </div>

            {/* Category Tabs */}
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Product categories"
            >
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-ocid="browse.category.tab"
                    role="tab"
                    aria-selected={activeCategory === cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                      activeCategory === cat.id
                        ? "gradient-gold text-primary-foreground border-transparent"
                        : "bg-secondary/50 text-muted-foreground border-border hover:text-foreground hover:bg-secondary"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Grid */}
          {isLoading ? (
            <div
              data-ocid="browse.loading_state"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                <div key={i} className="glass-card rounded-xl p-5 space-y-3">
                  <Skeleton className="h-32 w-full rounded-lg bg-secondary" />
                  <Skeleton className="h-5 w-3/4 bg-secondary" />
                  <Skeleton className="h-4 w-full bg-secondary" />
                  <Skeleton className="h-4 w-2/3 bg-secondary" />
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-6 w-20 bg-secondary" />
                    <Skeleton className="h-9 w-24 bg-secondary" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div data-ocid="browse.empty_state" className="text-center py-20">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                No products found
              </h3>
              <p className="text-muted-foreground">
                {search
                  ? "Try a different search term"
                  : "No products in this category yet"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product, i) => {
                const CatIcon = getCategoryIcon(product.category);
                return (
                  <motion.article
                    key={product.id}
                    data-ocid={`browse.product.item.${i + 1}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: i * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="glass-card rounded-xl p-5 flex flex-col gap-4 hover:border-primary/50 hover:shadow-gold transition-all group shadow-card"
                  >
                    {/* Category Icon Area */}
                    <div className="h-28 rounded-lg bg-gradient-to-br from-secondary to-muted flex items-center justify-center relative overflow-hidden">
                      <div
                        className="absolute inset-0 opacity-20"
                        style={{
                          background:
                            "radial-gradient(circle at 30% 50%, oklch(0.75 0.18 72 / 0.3), transparent)",
                        }}
                      />
                      <CatIcon className="w-10 h-10 text-primary opacity-60" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display font-semibold text-foreground text-base leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                        <span
                          className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${getCategoryColor(product.category)}`}
                        >
                          {product.category}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-1 border-t border-border/50">
                      <div>
                        <p className="text-xs text-muted-foreground">Price</p>
                        <p className="font-display font-bold text-lg text-primary">
                          ₹{formatINR(product.price)}
                        </p>
                      </div>
                      <Link to="/product/$id" params={{ id: product.id }}>
                        <Button
                          data-ocid={`browse.product.button.${i + 1}`}
                          size="sm"
                          variant="outline"
                          className="border-border hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-all"
                        >
                          View <ArrowRight className="ml-1 w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
