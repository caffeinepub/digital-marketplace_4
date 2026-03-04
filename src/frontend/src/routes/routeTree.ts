import {
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import RootLayout from "../components/layout/RootLayout";
import AdminPanelPage from "../pages/AdminPanelPage";
import BecomeSellerPage from "../pages/BecomeSellerPage";
import BrowsePage from "../pages/BrowsePage";
import ProductDetailPage from "../pages/ProductDetailPage";
import SellerDashboardPage from "../pages/SellerDashboardPage";

const rootRoute = createRootRoute({
  component: RootLayout,
});

const browseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: BrowsePage,
});

const productRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/product/$id",
  component: ProductDetailPage,
});

const becomeSellerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/become-seller",
  component: BecomeSellerPage,
});

const sellerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/seller",
  component: SellerDashboardPage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPanelPage,
});

export const routeTree = rootRoute.addChildren([
  browseRoute,
  productRoute,
  becomeSellerRoute,
  sellerRoute,
  adminRoute,
]);

// Needed for router type registration in App.tsx
const _router = createRouter({ routeTree });
export type AppRouter = typeof _router;
