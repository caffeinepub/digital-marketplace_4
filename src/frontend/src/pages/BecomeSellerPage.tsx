import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Shield,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsSeller, useRegisterAsSeller } from "../hooks/useQueries";

const BENEFITS = [
  {
    icon: TrendingUp,
    title: "80% Revenue Share",
    desc: "Keep the vast majority of every sale. We take just 20% to keep the marketplace running.",
  },
  {
    icon: Shield,
    title: "Secure & Decentralized",
    desc: "Built on the Internet Computer. Your products and earnings are protected by cryptography.",
  },
  {
    icon: Zap,
    title: "Instant Setup",
    desc: "Start selling in minutes. Upload your products and reach buyers immediately after approval.",
  },
  {
    icon: Users,
    title: "Growing Marketplace",
    desc: "Join a community of digital creators reaching customers around the world.",
  },
];

export default function BecomeSellerPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: isSeller, isLoading: checkingRole } = useIsSeller();
  const registerMutation = useRegisterAsSeller();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameError, setNameError] = useState("");
  const [descError, setDescError] = useState("");

  if (isSeller) {
    return (
      <div className="container mx-auto px-4 sm:px-6 py-20 text-center max-w-md">
        <CheckCircle2 className="w-14 h-14 text-chart-2 mx-auto mb-5" />
        <h2 className="font-display text-2xl font-bold text-foreground mb-3">
          You're already a seller!
        </h2>
        <p className="text-muted-foreground mb-6">
          Head to your dashboard to manage products and view earnings.
        </p>
        <Link to="/seller">
          <Button
            data-ocid="become-seller.dashboard.button"
            className="gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90"
          >
            Go to Seller Dashboard <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </Link>
      </div>
    );
  }

  const validate = () => {
    let valid = true;
    setNameError("");
    setDescError("");
    if (!name.trim()) {
      setNameError("Store name is required");
      valid = false;
    } else if (name.trim().length < 2) {
      setNameError("Store name must be at least 2 characters");
      valid = false;
    }
    if (!description.trim()) {
      setDescError("Description is required");
      valid = false;
    } else if (description.trim().length < 10) {
      setDescError("Description must be at least 10 characters");
      valid = false;
    }
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await registerMutation.mutateAsync({
        name: name.trim(),
        description: description.trim(),
      });
      toast.success("Welcome to the seller community!");
      navigate({ to: "/seller" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 py-12">
        {/* Back link */}
        <Link to="/" data-ocid="become-seller.back.link">
          <Button
            variant="ghost"
            size="sm"
            className="mb-8 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Browse
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start max-w-5xl mx-auto">
          {/* Left: Benefits */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-8"
          >
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-5">
                <Zap className="w-3 h-3" />
                For Creators
              </div>
              <h1 className="font-display font-bold text-4xl sm:text-5xl text-foreground leading-tight mb-4">
                Turn Your Work Into{" "}
                <span className="text-gradient-gold">Revenue</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Join thousands of creators selling digital products on the most
                transparent marketplace in the industry.
              </p>
            </div>

            <div className="space-y-4">
              {BENEFITS.map((benefit, i) => {
                const Icon = benefit.icon;
                return (
                  <motion.div
                    key={benefit.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 + i * 0.08 }}
                    className="glass-card rounded-xl p-4 flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-lg gradient-gold flex items-center justify-center shrink-0 shadow-gold">
                      <Icon className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-foreground mb-0.5">
                        {benefit.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {benefit.desc}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Commission breakdown */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="font-display font-semibold text-foreground mb-3">
                Revenue Split
              </h3>
              <div className="flex gap-2 items-center">
                <div className="flex-1 rounded-full h-3 overflow-hidden bg-secondary">
                  <div className="h-full w-4/5 gradient-gold" />
                </div>
                <span className="text-sm font-semibold text-primary">
                  80% yours
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                On a ₹1000 sale: you receive{" "}
                <strong className="text-foreground">₹800</strong>, platform fee:
                ₹200
              </p>
            </div>
          </motion.div>

          {/* Right: Registration Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="glass-card rounded-2xl p-8">
              <h2 className="font-display font-bold text-2xl text-foreground mb-1">
                Create Your Store
              </h2>
              <p className="text-muted-foreground text-sm mb-6">
                Set up your seller profile and start uploading products.
              </p>

              {!isAuthenticated ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 rounded-full gradient-gold flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <p className="text-muted-foreground text-sm mb-4">
                    You need to sign in with Internet Identity to become a
                    seller.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Click "Sign In" in the top navigation to get started.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-1.5">
                    <Label htmlFor="store-name" className="text-sm font-medium">
                      Store Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="store-name"
                      data-ocid="become-seller.name.input"
                      placeholder="e.g. Creative Studio Pro"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setNameError("");
                      }}
                      className={`bg-secondary border-border h-11 ${nameError ? "border-destructive" : ""}`}
                    />
                    {nameError && (
                      <p
                        data-ocid="become-seller.name.error_state"
                        className="text-xs text-destructive"
                      >
                        {nameError}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="store-description"
                      className="text-sm font-medium"
                    >
                      About Your Store{" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="store-description"
                      data-ocid="become-seller.description.textarea"
                      placeholder="Describe what you create and sell. What makes your products unique?"
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        setDescError("");
                      }}
                      rows={4}
                      className={`bg-secondary border-border resize-none ${descError ? "border-destructive" : ""}`}
                    />
                    {descError && (
                      <p
                        data-ocid="become-seller.description.error_state"
                        className="text-xs text-destructive"
                      >
                        {descError}
                      </p>
                    )}
                  </div>

                  <div className="pt-1">
                    <Button
                      data-ocid="become-seller.submit_button"
                      type="submit"
                      disabled={registerMutation.isPending || checkingRole}
                      className="w-full gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90 h-12 text-base"
                      size="lg"
                    >
                      {registerMutation.isPending
                        ? "Creating your store..."
                        : "Create My Store"}
                      {!registerMutation.isPending && (
                        <ArrowRight className="ml-2 w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  <p className="text-xs text-muted-foreground text-center">
                    By registering, you agree to our 80/20 revenue split.
                    Products are reviewed before going live.
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
