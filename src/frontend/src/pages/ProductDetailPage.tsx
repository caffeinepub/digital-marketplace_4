import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Code,
  Download,
  Lock,
  Music,
  Package,
  Palette,
  ShoppingCart,
  User,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllSellers,
  useProduct,
  usePurchaseProduct,
} from "../hooks/useQueries";
import { formatDate, formatINR } from "../utils/format";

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

export default function ProductDetailPage() {
  const { id } = useParams({ from: "/product/$id" });
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: product, isLoading } = useProduct(id);
  const { data: sellers } = useAllSellers();
  const purchaseMutation = usePurchaseProduct();

  const [purchased, setPurchased] = useState(false);
  const [saleData, setSaleData] = useState<{ sellerPayout: bigint } | null>(
    null,
  );

  const seller = sellers?.find(
    (s) => s.id.toString() === product?.sellerId?.toString(),
  );

  const handlePurchase = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to purchase");
      return;
    }
    try {
      const sale = await purchaseMutation.mutateAsync(id);
      setPurchased(true);
      setSaleData(sale);
      toast.success("Purchase successful! Your download is ready.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Purchase failed";
      toast.error(msg);
    }
  };

  if (isLoading) {
    return (
      <div
        data-ocid="product.loading_state"
        className="container mx-auto px-4 sm:px-6 py-12"
      >
        <div className="max-w-4xl mx-auto">
          <Skeleton className="h-6 w-24 mb-8 bg-secondary" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-8 w-3/4 bg-secondary" />
              <Skeleton className="h-4 w-full bg-secondary" />
              <Skeleton className="h-4 w-5/6 bg-secondary" />
              <Skeleton className="h-64 w-full bg-secondary rounded-xl" />
            </div>
            <div className="glass-card rounded-xl p-6 h-fit space-y-4">
              <Skeleton className="h-10 w-full bg-secondary" />
              <Skeleton className="h-12 w-full bg-secondary" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div
        data-ocid="product.error_state"
        className="container mx-auto px-4 sm:px-6 py-20 text-center"
      >
        <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h2 className="font-display text-2xl font-bold text-foreground mb-2">
          Product not found
        </h2>
        <p className="text-muted-foreground mb-6">
          This product may have been removed or doesn't exist.
        </p>
        <Link to="/">
          <Button variant="outline">
            <ArrowLeft className="mr-2 w-4 h-4" /> Back to Browse
          </Button>
        </Link>
      </div>
    );
  }

  const CatIcon = getCategoryIcon(product.category);

  return (
    <div className="container mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-5xl mx-auto">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Link
            to="/"
            data-ocid="product.back.link"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Browse
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <motion.div
            className="lg:col-span-2 space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Product Header */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryColor(product.category)}`}
                >
                  <CatIcon className="w-3 h-3" />
                  {product.category}
                </span>
              </div>
              <h1 className="font-display font-bold text-3xl sm:text-4xl text-foreground leading-tight mb-4">
                {product.name}
              </h1>
            </div>

            {/* Product Visual */}
            <div className="glass-card rounded-xl overflow-hidden">
              <div
                className="h-52 flex items-center justify-center relative"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.15 0.01 270), oklch(0.18 0.015 270))",
                }}
              >
                <div
                  className="absolute inset-0 opacity-30"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 50%, oklch(0.75 0.18 72 / 0.2), transparent 60%)",
                  }}
                />
                <CatIcon className="w-16 h-16 text-primary opacity-40" />
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="font-display font-semibold text-lg text-foreground mb-3">
                About this product
              </h2>
              <p className="text-muted-foreground leading-relaxed text-base whitespace-pre-wrap">
                {product.description}
              </p>
            </div>

            {/* Meta Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card rounded-lg p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Listed
                </div>
                <p className="font-medium text-foreground text-sm">
                  {product.createdAt > 0
                    ? formatDate(product.createdAt)
                    : "Recently added"}
                </p>
              </div>
              <div className="glass-card rounded-lg p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <User className="w-3.5 h-3.5" />
                  Seller
                </div>
                <p className="font-medium text-foreground text-sm">
                  {seller?.name || "Independent Creator"}
                </p>
              </div>
            </div>

            {seller && (
              <div className="glass-card rounded-xl p-5">
                <h3 className="font-display font-semibold text-base text-foreground mb-2">
                  About the Seller
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {seller.description}
                </p>
              </div>
            )}
          </motion.div>

          {/* Purchase Card */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:sticky lg:top-24 h-fit"
          >
            <div className="glass-card rounded-xl p-6 space-y-5">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Price</p>
                <p className="font-display font-bold text-3xl text-primary">
                  ₹{formatINR(product.price)}
                </p>
              </div>

              {purchased && saleData ? (
                <div
                  data-ocid="product.purchase.success_state"
                  className="space-y-4"
                >
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-chart-2/10 border border-chart-2/20">
                    <CheckCircle2 className="w-5 h-5 text-chart-2 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Purchase complete!
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Seller received ₹{formatINR(saleData.sellerPayout)}
                      </p>
                    </div>
                  </div>
                  <Button
                    data-ocid="product.download.button"
                    className="w-full gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90"
                    size="lg"
                  >
                    <Download className="mr-2 w-4 h-4" />
                    Download Product
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Your download link is ready. Thank you for your purchase!
                  </p>
                </div>
              ) : (
                <>
                  {!isAuthenticated && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted border border-border">
                      <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
                      <p className="text-xs text-muted-foreground">
                        Sign in to purchase this product
                      </p>
                    </div>
                  )}
                  <Button
                    data-ocid="product.purchase.button"
                    onClick={handlePurchase}
                    disabled={purchaseMutation.isPending || !isAuthenticated}
                    className="w-full gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90"
                    size="lg"
                  >
                    {purchaseMutation.isPending ? (
                      <>Processing...</>
                    ) : (
                      <>
                        <ShoppingCart className="mr-2 w-4 h-4" />
                        Purchase Now
                      </>
                    )}
                  </Button>
                  {purchaseMutation.isError && (
                    <p
                      data-ocid="product.purchase.error_state"
                      className="text-xs text-destructive text-center"
                    >
                      {purchaseMutation.error instanceof Error
                        ? purchaseMutation.error.message
                        : "Purchase failed. Please try again."}
                    </p>
                  )}
                  <div className="space-y-2 pt-1 border-t border-border/50">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Zap className="w-3 h-3 text-primary" />
                      Instant delivery after purchase
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Zap className="w-3 h-3 text-primary" />
                      Secure digital delivery
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.aside>
        </div>
      </div>
    </div>
  );
}
