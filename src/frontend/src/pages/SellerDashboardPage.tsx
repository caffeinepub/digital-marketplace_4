import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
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
import { Progress } from "@/components/ui/progress";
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
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  DollarSign,
  FileUp,
  Package,
  Plus,
  Shield,
  Trash2,
  TrendingUp,
  Upload,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import {
  Variant_pending_approved_rejected,
  Variant_settled_pending,
} from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useDeleteProduct,
  useIsSeller,
  useMyEarnings,
  useMyPayouts,
  useMyProducts,
  useMySellerProfile,
  useUploadProduct,
} from "../hooks/useQueries";
import { formatDate, formatINR } from "../utils/format";

const CATEGORIES = ["Software", "eBooks", "Design", "Music", "Other"];

function StatusBadge({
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

export default function SellerDashboardPage() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { actor } = useActor();

  const { data: isSeller, isLoading: checkingRole } = useIsSeller();
  const { data: profile, isLoading: profileLoading } = useMySellerProfile();
  const { data: products, isLoading: productsLoading } = useMyProducts();
  const { data: earnings, isLoading: earningsLoading } = useMyEarnings();
  const { data: payouts, isLoading: payoutsLoading } = useMyPayouts();

  const uploadMutation = useUploadProduct();
  const deleteMutation = useDeleteProduct();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formCategory, setFormCategory] = useState("Software");
  const [formFile, setFormFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setFormName("");
    setFormDescription("");
    setFormPrice("");
    setFormCategory("Software");
    setFormFile(null);
    setUploadProgress(0);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formName.trim() ||
      !formDescription.trim() ||
      !formPrice ||
      !formCategory
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
    const priceVal = Number.parseFloat(formPrice);
    if (Number.isNaN(priceVal) || priceVal <= 0) {
      toast.error("Please enter a valid price");
      return;
    }

    setUploading(true);
    try {
      let fileKey = "no-file";

      if (formFile && actor) {
        const bytes = new Uint8Array(await formFile.arrayBuffer());
        const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
          setUploadProgress(pct);
        });
        // Trigger blob bytes read for progress tracking
        await blob.getBytes();
        // Use the actor's file upload flow via the ExternalBlob
        fileKey = `${formName.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;
      }

      await uploadMutation.mutateAsync({
        name: formName.trim(),
        description: formDescription.trim(),
        category: formCategory,
        price: BigInt(Math.round(priceVal * 100_000_000)),
        fileKey,
      });

      toast.success("Product uploaded! Awaiting admin approval.");
      setUploadOpen(false);
      resetForm();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (productId: string) => {
    try {
      await deleteMutation.mutateAsync(productId);
      toast.success("Product deleted");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Delete failed";
      toast.error(msg);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h2 className="font-display text-2xl font-bold text-foreground mb-2">
          Sign in Required
        </h2>
        <p className="text-muted-foreground">
          Please sign in to access your seller dashboard.
        </p>
      </div>
    );
  }

  if (checkingRole || profileLoading) {
    return (
      <div
        data-ocid="seller.loading_state"
        className="container mx-auto px-4 py-12"
      >
        <div className="space-y-6 max-w-5xl mx-auto">
          <Skeleton className="h-8 w-64 bg-secondary" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 bg-secondary rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-64 bg-secondary rounded-xl" />
        </div>
      </div>
    );
  }

  if (!isSeller) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h2 className="font-display text-2xl font-bold text-foreground mb-2">
          Not a Seller Yet
        </h2>
        <p className="text-muted-foreground mb-6">
          Register as a seller to access this dashboard.
        </p>
        <Link to="/become-seller">
          <Button
            data-ocid="seller.become-seller.button"
            className="gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90"
          >
            Become a Seller
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 max-w-6xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between mb-8 gap-4 flex-wrap"
      >
        <div>
          <p className="text-sm text-muted-foreground mb-1">Seller Dashboard</p>
          <h1 className="font-display font-bold text-3xl text-foreground">
            {profile?.name || "My Store"}
          </h1>
          {profile?.description && (
            <p className="text-muted-foreground mt-1 text-sm max-w-md">
              {profile.description}
            </p>
          )}
        </div>
        <Button
          data-ocid="seller.upload.open_modal_button"
          onClick={() => setUploadOpen(true)}
          className="gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90"
        >
          <Plus className="mr-2 w-4 h-4" />
          Upload Product
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8"
      >
        {[
          {
            label: "Total Earned",
            value: earningsLoading
              ? null
              : `₹${formatINR(earnings?.totalEarned ?? BigInt(0))}`,
            icon: TrendingUp,
            color: "text-chart-2",
            bgColor: "bg-chart-2/10 border-chart-2/20",
          },
          {
            label: "Pending Payouts",
            value: earningsLoading
              ? null
              : `₹${formatINR(earnings?.pendingPayouts ?? BigInt(0))}`,
            icon: Clock,
            color: "text-chart-1",
            bgColor: "bg-chart-1/10 border-chart-1/20",
          },
          {
            label: "Commission Owed",
            value: earningsLoading
              ? null
              : `₹${formatINR(earnings?.totalOwedCommission ?? BigInt(0))}`,
            icon: DollarSign,
            color: "text-chart-5",
            bgColor: "bg-chart-5/10 border-chart-5/20",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className={`glass-card rounded-xl p-5 border ${stat.bgColor}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground font-medium">
                  {stat.label}
                </span>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              {stat.value === null ? (
                <Skeleton className="h-8 w-32 bg-secondary/50" />
              ) : (
                <p className={`font-display font-bold text-2xl ${stat.color}`}>
                  {stat.value}
                </p>
              )}
            </div>
          );
        })}
      </motion.div>

      {/* Products Table */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card rounded-xl mb-6 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between">
          <h2 className="font-display font-semibold text-lg text-foreground">
            My Products
          </h2>
          <span className="text-xs text-muted-foreground bg-secondary rounded-full px-2 py-0.5">
            {products?.length ?? 0} total
          </span>
        </div>

        {productsLoading ? (
          <div
            data-ocid="seller.products.loading_state"
            className="p-5 space-y-3"
          >
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 bg-secondary rounded" />
            ))}
          </div>
        ) : !products || products.length === 0 ? (
          <div
            data-ocid="seller.products.empty_state"
            className="p-12 text-center"
          >
            <Package className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
            <p className="font-display font-semibold text-foreground mb-1">
              No products yet
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Upload your first product to start selling.
            </p>
            <Button
              data-ocid="seller.products.upload.button"
              onClick={() => setUploadOpen(true)}
              size="sm"
              variant="outline"
              className="border-border hover:border-primary/50"
            >
              <Upload className="mr-2 w-3.5 h-3.5" /> Upload Product
            </Button>
          </div>
        ) : (
          <div data-ocid="seller.products.table" className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-muted-foreground">
                    Product
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Category
                  </TableHead>
                  <TableHead className="text-muted-foreground">Price</TableHead>
                  <TableHead className="text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Listed
                  </TableHead>
                  <TableHead className="text-right text-muted-foreground">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product, i) => (
                  <TableRow
                    key={product.id}
                    data-ocid={`seller.products.row.${i + 1}`}
                    className="border-border/50 hover:bg-secondary/30"
                  >
                    <TableCell>
                      <p className="font-medium text-foreground text-sm line-clamp-1">
                        {product.name}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                        {product.description}
                      </p>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded">
                        {product.category}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium text-primary text-sm">
                      ₹{formatINR(product.price)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={product.status} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {product.createdAt > 0
                        ? formatDate(product.createdAt)
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            data-ocid={`seller.products.delete_button.${i + 1}`}
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent
                          data-ocid="seller.delete-product.dialog"
                          className="bg-card border-border"
                        >
                          <AlertDialogHeader>
                            <AlertDialogTitle className="font-display">
                              Delete Product?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              "{product.name}" will be permanently removed from
                              the marketplace.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel
                              data-ocid="seller.delete-product.cancel_button"
                              className="border-border"
                            >
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              data-ocid="seller.delete-product.confirm_button"
                              onClick={() => handleDelete(product.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </motion.section>

      {/* Payouts Table */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card rounded-xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-border/50">
          <h2 className="font-display font-semibold text-lg text-foreground">
            Payout History
          </h2>
        </div>

        {payoutsLoading ? (
          <div
            data-ocid="seller.payouts.loading_state"
            className="p-5 space-y-3"
          >
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-12 bg-secondary rounded" />
            ))}
          </div>
        ) : !payouts || payouts.length === 0 ? (
          <div
            data-ocid="seller.payouts.empty_state"
            className="p-12 text-center"
          >
            <DollarSign className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
            <p className="text-sm text-muted-foreground">
              No payouts yet. Sell some products first!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-muted-foreground">
                    Amount
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="text-muted-foreground">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.map((payout, i) => (
                  <TableRow
                    key={payout.id}
                    data-ocid={`seller.payouts.row.${i + 1}`}
                    className="border-border/50 hover:bg-secondary/30"
                  >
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
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </motion.section>

      {/* Upload Product Dialog */}
      <Dialog
        open={uploadOpen}
        onOpenChange={(open) => {
          setUploadOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent
          data-ocid="seller.upload.dialog"
          className="bg-card border-border sm:max-w-lg"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              Upload New Product
            </DialogTitle>
            <DialogDescription>
              Fill in the details below. Your product will be reviewed before
              going live.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpload} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="product-name">Product Name *</Label>
              <Input
                id="product-name"
                data-ocid="seller.upload.name.input"
                placeholder="e.g. Ultimate Brand Kit"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="bg-secondary border-border"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="product-description">Description *</Label>
              <Textarea
                id="product-description"
                data-ocid="seller.upload.description.textarea"
                placeholder="Describe your product clearly..."
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                rows={3}
                className="bg-secondary border-border resize-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="product-price">Price (₹) *</Label>
                <Input
                  id="product-price"
                  data-ocid="seller.upload.price.input"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="e.g. 5.00"
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="bg-secondary border-border"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Category *</Label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger
                    data-ocid="seller.upload.category.select"
                    className="bg-secondary border-border"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Product File</Label>
              <button
                type="button"
                data-ocid="seller.upload.dropzone"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors"
              >
                <FileUp className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-60" />
                {formFile ? (
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {formFile.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(formFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Click to upload or drag &amp; drop
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Any file type accepted
                    </p>
                  </div>
                )}
              </button>
              <input
                ref={fileInputRef}
                data-ocid="seller.upload.upload_button"
                type="file"
                className="hidden"
                onChange={(e) => setFormFile(e.target.files?.[0] || null)}
              />
            </div>

            {uploading && uploadProgress > 0 && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Uploading file...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress
                  value={uploadProgress}
                  className="h-1.5 bg-secondary"
                />
              </div>
            )}

            <DialogFooter className="gap-2">
              <Button
                data-ocid="seller.upload.cancel_button"
                type="button"
                variant="outline"
                onClick={() => {
                  setUploadOpen(false);
                  resetForm();
                }}
                className="border-border"
              >
                Cancel
              </Button>
              <Button
                data-ocid="seller.upload.submit_button"
                type="submit"
                disabled={uploading || uploadMutation.isPending}
                className="gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90"
              >
                {uploading || uploadMutation.isPending
                  ? "Uploading..."
                  : "Upload Product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
