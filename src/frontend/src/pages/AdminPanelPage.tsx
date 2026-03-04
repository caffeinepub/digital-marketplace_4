import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock,
  DollarSign,
  Info,
  Package,
  Plus,
  Shield,
  TrendingUp,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Variant_pending_approved_rejected,
  Variant_settled_pending,
} from "../backend.d";
import type { SellerProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllPayouts,
  useAllProducts,
  useAllSales,
  useAllSellers,
  useApproveProduct,
  useCreatePayoutRecord,
  useIsAdmin,
  useMarkPayoutSettled,
  useRejectProduct,
} from "../hooks/useQueries";
import { formatDate, formatINR, truncatePrincipal } from "../utils/format";

function ProductStatusBadge({
  status,
}: { status: Variant_pending_approved_rejected }) {
  if (status === Variant_pending_approved_rejected.approved) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-chart-2/10 text-chart-2 border border-chart-2/20">
        <CheckCircle2 className="w-3 h-3" /> Approved
      </span>
    );
  }
  if (status === Variant_pending_approved_rejected.rejected) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20">
        <XCircle className="w-3 h-3" /> Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
      <AlertCircle className="w-3 h-3" /> Pending
    </span>
  );
}

function PayoutStatusBadge({ status }: { status: Variant_settled_pending }) {
  if (status === Variant_settled_pending.settled) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-chart-2/10 text-chart-2 border border-chart-2/20">
        <CheckCircle2 className="w-3 h-3" /> Settled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-chart-5/10 text-chart-5 border border-chart-5/20">
      <Clock className="w-3 h-3" /> Pending
    </span>
  );
}

export default function AdminPanelPage() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: isAdmin, isLoading: checkingAdmin } = useIsAdmin();
  const { data: products, isLoading: productsLoading } = useAllProducts();
  const { data: sellers, isLoading: sellersLoading } = useAllSellers();
  const { data: sales, isLoading: salesLoading } = useAllSales();
  const { data: payouts, isLoading: payoutsLoading } = useAllPayouts();

  const approveMutation = useApproveProduct();
  const rejectMutation = useRejectProduct();
  const createPayoutMutation = useCreatePayoutRecord();
  const markSettledMutation = useMarkPayoutSettled();

  const [createPayoutOpen, setCreatePayoutOpen] = useState(false);
  const [selectedSellerId, setSelectedSellerId] = useState("");
  const [payoutAmount, setPayoutAmount] = useState("");
  const [loginHelpOpen, setLoginHelpOpen] = useState(false);

  const handleApprove = async (productId: string) => {
    try {
      await approveMutation.mutateAsync(productId);
      toast.success("Product approved and listed!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Approval failed");
    }
  };

  const handleReject = async (productId: string) => {
    try {
      await rejectMutation.mutateAsync(productId);
      toast.success("Product rejected");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Rejection failed");
    }
  };

  const handleMarkSettled = async (payoutId: string) => {
    try {
      await markSettledMutation.mutateAsync(payoutId);
      toast.success("Payout marked as settled");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to mark as settled",
      );
    }
  };

  const handleCreatePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSellerId || !payoutAmount) {
      toast.error("Select a seller and enter an amount");
      return;
    }
    const amount = Number.parseFloat(payoutAmount);
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    const seller = sellers?.find((s) => s.id.toString() === selectedSellerId);
    if (!seller) {
      toast.error("Seller not found");
      return;
    }

    try {
      await createPayoutMutation.mutateAsync({
        sellerId: seller.id,
        amount: BigInt(Math.round(amount * 100_000_000)),
      });
      toast.success("Payout record created");
      setCreatePayoutOpen(false);
      setSelectedSellerId("");
      setPayoutAmount("");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create payout",
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <div className="w-16 h-16 rounded-full gradient-gold flex items-center justify-center mx-auto mb-6 shadow-gold">
          <Shield className="w-8 h-8 text-primary-foreground" />
        </div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-3">
          Admin Sign In Required
        </h2>
        <p className="text-muted-foreground mb-2">
          Sign in with Internet Identity (your digital ID) to access the Admin
          Panel.
        </p>
        <p className="text-sm text-muted-foreground mb-8">
          It's free, secure, and works like a password manager.
        </p>
        <Button
          data-ocid="admin.signin.button"
          onClick={() => login()}
          disabled={isLoggingIn}
          className="gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90 h-12 px-8"
          size="lg"
        >
          {isLoggingIn ? "Connecting..." : "Sign In with Internet Identity"}
        </Button>
      </div>
    );
  }

  if (checkingAdmin) {
    return (
      <div
        data-ocid="admin.loading_state"
        className="container mx-auto px-4 py-12"
      >
        <div className="space-y-4 max-w-5xl mx-auto">
          <Skeleton className="h-8 w-48 bg-secondary" />
          <Skeleton className="h-12 w-full bg-secondary" />
          <Skeleton className="h-64 bg-secondary rounded-xl" />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        data-ocid="admin.error_state"
        className="container mx-auto px-4 py-20 text-center max-w-md"
      >
        <Shield className="w-12 h-12 text-destructive/50 mx-auto mb-4" />
        <h2 className="font-display text-2xl font-bold text-foreground mb-2">
          Access Denied
        </h2>
        <p className="text-muted-foreground">
          You don't have admin privileges to view this panel.
        </p>
      </div>
    );
  }

  // Summary stats
  const totalRevenue =
    sales?.reduce((acc, s) => acc + s.commission, BigInt(0)) ?? BigInt(0);
  const pendingProducts =
    products?.filter(
      (p) => p.status === Variant_pending_approved_rejected.pending,
    ).length ?? 0;
  const pendingPayouts =
    payouts?.filter((p) => p.status === Variant_settled_pending.pending)
      .length ?? 0;

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 max-w-7xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg gradient-gold flex items-center justify-center shadow-gold">
            <Shield className="w-4 h-4 text-primary-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">Admin</p>
        </div>
        <h1 className="font-display font-bold text-3xl text-foreground">
          Control Panel
        </h1>
      </motion.div>

      {/* Admin Login Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="mb-6"
      >
        <button
          type="button"
          data-ocid="admin.login-help.toggle"
          onClick={() => setLoginHelpOpen((v) => !v)}
          className="w-full flex items-center gap-2 px-4 py-3 rounded-xl border border-chart-3/30 bg-chart-3/5 hover:bg-chart-3/10 transition-colors text-left"
        >
          <Info className="w-4 h-4 text-chart-3 shrink-0" />
          <span className="text-sm font-medium text-chart-3 flex-1">
            Admin Login Help — How to sign in
          </span>
          <span className="text-xs text-chart-3/60">
            {loginHelpOpen ? "Hide" : "Show"}
          </span>
        </button>
        {loginHelpOpen && (
          <div className="mt-1 px-4 py-4 rounded-b-xl border border-t-0 border-chart-3/30 bg-chart-3/5 space-y-3">
            <p className="text-sm text-foreground/90">
              <span className="font-semibold text-chart-3">
                You are currently signed in with Internet Identity.
              </span>{" "}
              This is the primary and most secure way to access the Admin Panel.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              For email-based login, you can set up a secondary login by sharing
              your Internet Identity anchor number with your email account.
              Alternatively, contact your platform developer to configure email
              authentication in a future update.
            </p>
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground/70">Tip:</span>{" "}
              Internet Identity works like a password manager — each device
              generates a secure key, so no password is needed.
            </p>
          </div>
        )}
      </motion.div>

      {/* Stats Overview */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
      >
        {[
          {
            label: "Total Commission",
            value: `₹${formatINR(totalRevenue)}`,
            icon: TrendingUp,
            color: "text-chart-2",
            border: "border-chart-2/20",
          },
          {
            label: "Pending Reviews",
            value: pendingProducts,
            icon: AlertCircle,
            color: "text-chart-1",
            border: "border-chart-1/20",
          },
          {
            label: "Total Sellers",
            value: sellers?.length ?? 0,
            icon: Users,
            color: "text-chart-4",
            border: "border-chart-4/20",
          },
          {
            label: "Pending Payouts",
            value: pendingPayouts,
            icon: Clock,
            color: "text-chart-5",
            border: "border-chart-5/20",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className={`glass-card rounded-xl p-4 border ${stat.border}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground font-medium">
                  {stat.label}
                </span>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <p className={`font-display font-bold text-xl ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          );
        })}
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Tabs defaultValue="products">
          <TabsList
            data-ocid="admin.tabs"
            className="bg-secondary border border-border mb-6 h-10"
          >
            <TabsTrigger
              data-ocid="admin.products.tab"
              value="products"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-sm"
            >
              <Package className="w-3.5 h-3.5 mr-1.5" />
              Products
              {pendingProducts > 0 && (
                <span className="ml-1.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                  {pendingProducts}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger
              data-ocid="admin.sellers.tab"
              value="sellers"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-sm"
            >
              <Users className="w-3.5 h-3.5 mr-1.5" />
              Sellers
            </TabsTrigger>
            <TabsTrigger
              data-ocid="admin.sales.tab"
              value="sales"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-sm"
            >
              <BarChart3 className="w-3.5 h-3.5 mr-1.5" />
              Sales
            </TabsTrigger>
            <TabsTrigger
              data-ocid="admin.payouts.tab"
              value="payouts"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-sm"
            >
              <Wallet className="w-3.5 h-3.5 mr-1.5" />
              Payouts
            </TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products">
            <div className="glass-card rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-border/50">
                <h2 className="font-display font-semibold text-lg text-foreground">
                  All Products
                </h2>
                <p className="text-sm text-muted-foreground">
                  Review and manage product listings
                </p>
              </div>
              {productsLoading ? (
                <div
                  data-ocid="admin.products.loading_state"
                  className="p-5 space-y-3"
                >
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-14 bg-secondary rounded" />
                  ))}
                </div>
              ) : !products || products.length === 0 ? (
                <div
                  data-ocid="admin.products.empty_state"
                  className="p-12 text-center"
                >
                  <Package className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                  <p className="text-sm text-muted-foreground">
                    No products in the system yet
                  </p>
                </div>
              ) : (
                <div
                  data-ocid="admin.products.table"
                  className="overflow-x-auto"
                >
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/50 hover:bg-transparent">
                        <TableHead className="text-muted-foreground">
                          Product
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Seller
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Category
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Price
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Status
                        </TableHead>
                        <TableHead className="text-right text-muted-foreground">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products.map((product, i) => {
                        const seller = sellers?.find(
                          (s) =>
                            s.id.toString() === product.sellerId.toString(),
                        );
                        return (
                          <TableRow
                            key={product.id}
                            data-ocid={`admin.products.row.${i + 1}`}
                            className="border-border/50 hover:bg-secondary/30"
                          >
                            <TableCell>
                              <p className="font-medium text-foreground text-sm line-clamp-1">
                                {product.name}
                              </p>
                              <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5 max-w-xs">
                                {product.description}
                              </p>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {seller?.name ||
                                truncatePrincipal(product.sellerId.toString())}
                            </TableCell>
                            <TableCell>
                              <span className="text-xs bg-secondary text-muted-foreground px-2 py-0.5 rounded">
                                {product.category}
                              </span>
                            </TableCell>
                            <TableCell className="font-medium text-primary text-sm">
                              ₹{formatINR(product.price)}
                            </TableCell>
                            <TableCell>
                              <ProductStatusBadge status={product.status} />
                            </TableCell>
                            <TableCell className="text-right">
                              {product.status ===
                                Variant_pending_approved_rejected.pending && (
                                <div className="flex items-center justify-end gap-2">
                                  <Button
                                    data-ocid={`admin.products.approve_button.${i + 1}`}
                                    onClick={() => handleApprove(product.id)}
                                    disabled={approveMutation.isPending}
                                    size="sm"
                                    className="h-7 px-3 bg-chart-2/10 text-chart-2 border border-chart-2/20 hover:bg-chart-2/20 text-xs font-medium"
                                    variant="outline"
                                  >
                                    <CheckCircle2 className="w-3 h-3 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    data-ocid={`admin.products.reject_button.${i + 1}`}
                                    onClick={() => handleReject(product.id)}
                                    disabled={rejectMutation.isPending}
                                    size="sm"
                                    className="h-7 px-3 bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/20 text-xs font-medium"
                                    variant="outline"
                                  >
                                    <XCircle className="w-3 h-3 mr-1" />
                                    Reject
                                  </Button>
                                </div>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Sellers Tab */}
          <TabsContent value="sellers">
            <div className="glass-card rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-border/50">
                <h2 className="font-display font-semibold text-lg text-foreground">
                  All Sellers
                </h2>
              </div>
              {sellersLoading ? (
                <div
                  data-ocid="admin.sellers.loading_state"
                  className="p-5 space-y-3"
                >
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 bg-secondary rounded" />
                  ))}
                </div>
              ) : !sellers || sellers.length === 0 ? (
                <div
                  data-ocid="admin.sellers.empty_state"
                  className="p-12 text-center"
                >
                  <Users className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                  <p className="text-sm text-muted-foreground">
                    No sellers registered yet
                  </p>
                </div>
              ) : (
                <div
                  data-ocid="admin.sellers.table"
                  className="overflow-x-auto"
                >
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/50 hover:bg-transparent">
                        <TableHead className="text-muted-foreground">
                          Seller
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Principal
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Total Earned
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Commission Owed
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Registered
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sellers.map((seller: SellerProfile, i: number) => (
                        <TableRow
                          key={seller.id.toString()}
                          data-ocid={`admin.sellers.row.${i + 1}`}
                          className="border-border/50 hover:bg-secondary/30"
                        >
                          <TableCell>
                            <p className="font-medium text-foreground text-sm">
                              {seller.name}
                            </p>
                            {seller.description && (
                              <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5 max-w-xs">
                                {seller.description}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground font-mono">
                            {truncatePrincipal(seller.id.toString())}
                          </TableCell>
                          <TableCell className="font-medium text-chart-2 text-sm">
                            ₹{formatINR(seller.totalEarned)}
                          </TableCell>
                          <TableCell className="font-medium text-chart-5 text-sm">
                            ₹{formatINR(seller.totalOwedCommission)}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {seller.registeredAt > 0
                              ? formatDate(seller.registeredAt)
                              : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Sales Tab */}
          <TabsContent value="sales">
            <div className="glass-card rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between">
                <div>
                  <h2 className="font-display font-semibold text-lg text-foreground">
                    All Sales
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Platform commission:{" "}
                    {sales && sales.length > 0
                      ? `₹${formatINR(totalRevenue)} total`
                      : "No sales yet"}
                  </p>
                </div>
                {sales && sales.length > 0 && (
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">
                      Total transactions
                    </p>
                    <p className="font-display font-bold text-xl text-primary">
                      {sales.length}
                    </p>
                  </div>
                )}
              </div>
              {salesLoading ? (
                <div
                  data-ocid="admin.sales.loading_state"
                  className="p-5 space-y-3"
                >
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 bg-secondary rounded" />
                  ))}
                </div>
              ) : !sales || sales.length === 0 ? (
                <div
                  data-ocid="admin.sales.empty_state"
                  className="p-12 text-center"
                >
                  <BarChart3 className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                  <p className="text-sm text-muted-foreground">
                    No sales recorded yet
                  </p>
                </div>
              ) : (
                <div data-ocid="admin.sales.table" className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/50 hover:bg-transparent">
                        <TableHead className="text-muted-foreground">
                          Product ID
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Buyer
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Sale Price
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          20% Commission
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Seller Payout
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Date
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sales.map((sale, i) => (
                        <TableRow
                          key={sale.id}
                          data-ocid={`admin.sales.row.${i + 1}`}
                          className="border-border/50 hover:bg-secondary/30"
                        >
                          <TableCell className="text-xs text-muted-foreground font-mono">
                            {sale.productId.slice(0, 12)}...
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground font-mono">
                            {truncatePrincipal(sale.buyerId.toString())}
                          </TableCell>
                          <TableCell className="font-medium text-foreground text-sm">
                            ₹{formatINR(sale.salePrice)}
                          </TableCell>
                          <TableCell className="font-medium text-chart-1 text-sm">
                            ₹{formatINR(sale.commission)}
                          </TableCell>
                          <TableCell className="font-medium text-chart-2 text-sm">
                            ₹{formatINR(sale.sellerPayout)}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {sale.timestamp > 0
                              ? formatDate(sale.timestamp)
                              : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Payouts Tab */}
          <TabsContent value="payouts">
            <div className="glass-card rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between">
                <div>
                  <h2 className="font-display font-semibold text-lg text-foreground">
                    Payout Records
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Track and settle seller payouts
                  </p>
                </div>
                <Button
                  data-ocid="admin.payouts.create.open_modal_button"
                  onClick={() => setCreatePayoutOpen(true)}
                  size="sm"
                  className="gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90"
                >
                  <Plus className="mr-1.5 w-3.5 h-3.5" />
                  Create Payout
                </Button>
              </div>
              {payoutsLoading ? (
                <div
                  data-ocid="admin.payouts.loading_state"
                  className="p-5 space-y-3"
                >
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 bg-secondary rounded" />
                  ))}
                </div>
              ) : !payouts || payouts.length === 0 ? (
                <div
                  data-ocid="admin.payouts.empty_state"
                  className="p-12 text-center"
                >
                  <Wallet className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                  <p className="text-sm text-muted-foreground">
                    No payout records yet
                  </p>
                </div>
              ) : (
                <div
                  data-ocid="admin.payouts.table"
                  className="overflow-x-auto"
                >
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/50 hover:bg-transparent">
                        <TableHead className="text-muted-foreground">
                          Seller
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Amount
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Status
                        </TableHead>
                        <TableHead className="text-muted-foreground">
                          Date
                        </TableHead>
                        <TableHead className="text-right text-muted-foreground">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payouts.map((payout, i) => {
                        const seller = sellers?.find(
                          (s) => s.id.toString() === payout.sellerId.toString(),
                        );
                        return (
                          <TableRow
                            key={payout.id}
                            data-ocid={`admin.payouts.row.${i + 1}`}
                            className="border-border/50 hover:bg-secondary/30"
                          >
                            <TableCell className="text-sm text-foreground">
                              {seller?.name ||
                                truncatePrincipal(payout.sellerId.toString())}
                            </TableCell>
                            <TableCell className="font-medium text-primary text-sm">
                              ₹{formatINR(payout.amount)}
                            </TableCell>
                            <TableCell>
                              <PayoutStatusBadge status={payout.status} />
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {payout.createdAt > 0
                                ? formatDate(payout.createdAt)
                                : "—"}
                            </TableCell>
                            <TableCell className="text-right">
                              {payout.status ===
                                Variant_settled_pending.pending && (
                                <Button
                                  data-ocid={`admin.payouts.settle_button.${i + 1}`}
                                  onClick={() => handleMarkSettled(payout.id)}
                                  disabled={markSettledMutation.isPending}
                                  size="sm"
                                  variant="outline"
                                  className="h-7 px-3 text-xs border-chart-2/30 text-chart-2 hover:bg-chart-2/10"
                                >
                                  Mark Settled
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Create Payout Dialog */}
      <Dialog open={createPayoutOpen} onOpenChange={setCreatePayoutOpen}>
        <DialogContent
          data-ocid="admin.create-payout.dialog"
          className="bg-card border-border"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              Create Payout Record
            </DialogTitle>
            <DialogDescription>
              Record a payout to a seller. This tracks the amount owed outside
              the blockchain.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreatePayout} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Seller</Label>
              <Select
                value={selectedSellerId}
                onValueChange={setSelectedSellerId}
              >
                <SelectTrigger
                  data-ocid="admin.create-payout.seller.select"
                  className="bg-secondary border-border"
                >
                  <SelectValue placeholder="Select a seller" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {sellers?.map((seller) => (
                    <SelectItem
                      key={seller.id.toString()}
                      value={seller.id.toString()}
                    >
                      <div>
                        <span className="font-medium">{seller.name}</span>
                        <span className="ml-2 text-xs text-muted-foreground">
                          Owed: ₹{formatINR(seller.totalOwedCommission)}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="payout-amount">Amount (₹)</Label>
              <Input
                id="payout-amount"
                data-ocid="admin.create-payout.amount.input"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 50.00"
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(e.target.value)}
                className="bg-secondary border-border"
              />
            </div>

            <DialogFooter className="gap-2">
              <Button
                data-ocid="admin.create-payout.cancel_button"
                type="button"
                variant="outline"
                onClick={() => setCreatePayoutOpen(false)}
                className="border-border"
              >
                Cancel
              </Button>
              <Button
                data-ocid="admin.create-payout.submit_button"
                type="submit"
                disabled={createPayoutMutation.isPending}
                className="gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90"
              >
                {createPayoutMutation.isPending
                  ? "Creating..."
                  : "Create Payout"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
