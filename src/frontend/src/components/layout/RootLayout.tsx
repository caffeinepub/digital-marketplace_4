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
import { useQueryClient } from "@tanstack/react-query";
import { Link, Outlet, useRouter } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Menu,
  Shield,
  ShoppingBag,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import {
  useGetCallerUserProfile,
  useIsAdmin,
  useIsSeller,
  useRegisterAdmin,
  useSaveCallerUserProfile,
} from "../../hooks/useQueries";

export default function RootLayout() {
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const isAuthenticated = !!identity;
  const queryClient = useQueryClient();

  const { data: isAdmin } = useIsAdmin();
  const { data: isSeller } = useIsSeller();
  const {
    data: userProfile,
    isFetched: profileFetched,
    isLoading: profileLoading,
  } = useGetCallerUserProfile();
  const registerAdmin = useRegisterAdmin();
  const saveProfile = useSaveCallerUserProfile();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [nameDialogOpen, setNameDialogOpen] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [adminRegistered, setAdminRegistered] = useState(false);

  const router = useRouter();

  // Auto-register admin on first login (intentionally run only once on auth change)
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional - only run on auth change
  useEffect(() => {
    if (isAuthenticated && !adminRegistered) {
      setAdminRegistered(true);
      registerAdmin.mutate(undefined, {
        onError: () => {
          // Admin already registered, not an error
        },
      });
    }
  }, [isAuthenticated]);

  // Show name setup dialog for new users
  const showNameDialog =
    isAuthenticated &&
    !profileLoading &&
    profileFetched &&
    userProfile === null &&
    !nameDialogOpen;

  useEffect(() => {
    if (showNameDialog) {
      setNameDialogOpen(true);
    }
  }, [showNameDialog]);

  const handleSaveName = async () => {
    if (!nameInput.trim()) return;
    setSavingName(true);
    try {
      await saveProfile.mutateAsync({ name: nameInput.trim() });
      setNameDialogOpen(false);
      toast.success("Welcome to DigitalMarket India!");
    } catch {
      toast.error("Failed to save your name");
    } finally {
      setSavingName(false);
    }
  };

  const handleAuthAction = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
      router.navigate({ to: "/" });
    } else {
      login();
    }
  };

  const displayName =
    userProfile?.name ||
    (identity ? `${identity.getPrincipal().toString().slice(0, 8)}...` : "");

  return (
    <div className="min-h-screen mesh-bg flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            data-ocid="nav.link"
            className="flex items-center gap-2 group"
          >
            <div className="w-8 h-8 gradient-gold rounded-lg flex items-center justify-center shadow-gold">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg text-foreground tracking-tight">
              Digital<span className="text-gradient-gold">Market</span>
              <span className="text-xs font-medium text-primary/70 ml-1 align-middle">
                India
              </span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              data-ocid="nav.browse.link"
              className="px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              Browse
            </Link>
            {isAuthenticated && isSeller && (
              <Link
                to="/seller"
                data-ocid="nav.seller.link"
                className="px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors flex items-center gap-1.5"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Seller Dashboard
              </Link>
            )}
            {isAuthenticated && isAdmin && (
              <Link
                to="/admin"
                data-ocid="nav.admin.link"
                className="px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5" />
                Admin Panel
              </Link>
            )}
            {isAuthenticated && !isSeller && (
              <Link
                to="/become-seller"
                data-ocid="nav.become-seller.link"
                className="px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Become a Seller
              </Link>
            )}
          </nav>

          {/* Auth Button */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated && (
              <span className="text-sm text-muted-foreground font-medium">
                {displayName}
              </span>
            )}
            <Button
              data-ocid="nav.auth.button"
              onClick={handleAuthAction}
              disabled={isLoggingIn || isInitializing}
              variant={isAuthenticated ? "outline" : "default"}
              size="sm"
              className={
                !isAuthenticated
                  ? "gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90"
                  : ""
              }
            >
              {isLoggingIn
                ? "Connecting..."
                : isAuthenticated
                  ? "Sign Out"
                  : "Sign In"}
            </Button>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            data-ocid="nav.mobile.toggle"
            className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-border/50 overflow-hidden"
            >
              <div className="container mx-auto px-4 py-3 flex flex-col gap-1">
                <Link
                  to="/"
                  data-ocid="nav.mobile.browse.link"
                  className="px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Browse
                </Link>
                {isAuthenticated && isSeller && (
                  <Link
                    to="/seller"
                    data-ocid="nav.mobile.seller.link"
                    className="px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Seller Dashboard
                  </Link>
                )}
                {isAuthenticated && isAdmin && (
                  <Link
                    to="/admin"
                    data-ocid="nav.mobile.admin.link"
                    className="px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Admin Panel
                  </Link>
                )}
                {isAuthenticated && !isSeller && (
                  <Link
                    to="/become-seller"
                    data-ocid="nav.mobile.become-seller.link"
                    className="px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Become a Seller
                  </Link>
                )}
                <div className="pt-2 border-t border-border/50">
                  {isAuthenticated && (
                    <p className="px-3 py-1 text-xs text-muted-foreground">
                      {displayName}
                    </p>
                  )}
                  <Button
                    data-ocid="nav.mobile.auth.button"
                    onClick={() => {
                      handleAuthAction();
                      setMobileMenuOpen(false);
                    }}
                    disabled={isLoggingIn}
                    variant={isAuthenticated ? "outline" : "default"}
                    size="sm"
                    className={`mx-3 mt-1 ${!isAuthenticated ? "gradient-gold text-primary-foreground border-0 font-semibold" : ""}`}
                  >
                    {isLoggingIn
                      ? "Connecting..."
                      : isAuthenticated
                        ? "Sign Out"
                        : "Sign In"}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 mt-auto">
        <div className="container mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 gradient-gold rounded flex items-center justify-center">
              <Zap className="w-3 h-3 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-sm text-foreground">
              Digital<span className="text-gradient-gold">Market</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/"
              data-ocid="footer.browse.link"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Browse
            </Link>
            <Link
              to="/become-seller"
              data-ocid="footer.become-seller.link"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Sell
            </Link>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}. Built with{" "}
            <span className="text-gradient-gold">♥</span> using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>

      {/* Name Setup Dialog */}
      <Dialog open={nameDialogOpen} onOpenChange={setNameDialogOpen}>
        <DialogContent
          data-ocid="name-setup.dialog"
          className="bg-card border-border"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              Welcome to DigitalMarket India
            </DialogTitle>
            <DialogDescription>
              What should we call you? This name will be shown across the
              platform.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Label htmlFor="name-input">Your Name</Label>
            <Input
              id="name-input"
              data-ocid="name-setup.input"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="e.g. Alex Chen"
              className="mt-2 bg-secondary border-border"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveName();
              }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button
              data-ocid="name-setup.submit_button"
              onClick={handleSaveName}
              disabled={savingName || !nameInput.trim()}
              className="gradient-gold text-primary-foreground border-0 font-semibold hover:opacity-90"
            >
              {savingName ? "Saving..." : "Get Started"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
