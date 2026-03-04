import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  PayoutRecord,
  Product,
  Sale,
  SellerProfile,
  UploadProductInput,
  UserProfile,
} from "../backend.d";
import type { UserRole } from "../backend.d";
import { useActor } from "./useActor";

// ─── Profile ──────────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// ─── Admin / Role ──────────────────────────────────────────────────────────────

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsSeller() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isSeller"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isSeller();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRegisterAdmin() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.registerAdmin();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["isAdmin"] });
    },
  });
}

export function useAssignRole() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      role,
    }: {
      user: Principal;
      role: UserRole;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.assignCallerUserRole(user, role);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allSellers"] });
    },
  });
}

// ─── Seller ────────────────────────────────────────────────────────────────────

export function useMySellerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<SellerProfile | null>({
    queryKey: ["mySellerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMySellerProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRegisterAsSeller() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      description,
    }: {
      name: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.registerAsSeller(name, description);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["mySellerProfile"] });
      qc.invalidateQueries({ queryKey: ["isSeller"] });
      qc.invalidateQueries({ queryKey: ["allSellers"] });
    },
  });
}

export function useAllSellers() {
  const { actor, isFetching } = useActor();
  return useQuery<SellerProfile[]>({
    queryKey: ["allSellers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSellers();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Products ──────────────────────────────────────────────────────────────────

export function useApprovedProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["approvedProducts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listApprovedProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useProduct(productId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Product | null>({
    queryKey: ["product", productId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getProduct(productId);
    },
    enabled: !!actor && !isFetching && !!productId,
  });
}

export function useMyProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["myProducts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["allProducts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUploadProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UploadProductInput) => {
      if (!actor) throw new Error("Actor not available");
      return actor.uploadProduct(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myProducts"] });
      qc.invalidateQueries({ queryKey: ["allProducts"] });
    },
  });
}

export function useApproveProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.approveProduct(productId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allProducts"] });
      qc.invalidateQueries({ queryKey: ["approvedProducts"] });
    },
  });
}

export function useRejectProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.rejectProduct(productId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allProducts"] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteProduct(productId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myProducts"] });
      qc.invalidateQueries({ queryKey: ["allProducts"] });
      qc.invalidateQueries({ queryKey: ["approvedProducts"] });
    },
  });
}

export function usePurchaseProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.purchaseProduct(productId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myPurchases"] });
      qc.invalidateQueries({ queryKey: ["allSales"] });
      qc.invalidateQueries({ queryKey: ["myEarnings"] });
    },
  });
}

// ─── Sales ─────────────────────────────────────────────────────────────────────

export function useAllSales() {
  const { actor, isFetching } = useActor();
  return useQuery<Sale[]>({
    queryKey: ["allSales"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSales();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyPurchases() {
  const { actor, isFetching } = useActor();
  return useQuery<Sale[]>({
    queryKey: ["myPurchases"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyPurchases();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Earnings ──────────────────────────────────────────────────────────────────

export function useMyEarnings() {
  const { actor, isFetching } = useActor();
  return useQuery<{
    totalOwedCommission: bigint;
    totalEarned: bigint;
    pendingPayouts: bigint;
  }>({
    queryKey: ["myEarnings"],
    queryFn: async () => {
      if (!actor)
        return {
          totalOwedCommission: BigInt(0),
          totalEarned: BigInt(0),
          pendingPayouts: BigInt(0),
        };
      return actor.getMyEarnings();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Payouts ───────────────────────────────────────────────────────────────────

export function useMyPayouts() {
  const { actor, isFetching } = useActor();
  return useQuery<PayoutRecord[]>({
    queryKey: ["myPayouts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyPayouts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllPayouts() {
  const { actor, isFetching } = useActor();
  return useQuery<PayoutRecord[]>({
    queryKey: ["allPayouts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPayouts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreatePayoutRecord() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      sellerId,
      amount,
    }: {
      sellerId: Principal;
      amount: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createPayoutRecord(sellerId, amount);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allPayouts"] });
      qc.invalidateQueries({ queryKey: ["myPayouts"] });
    },
  });
}

export function useMarkPayoutSettled() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payoutId: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.markPayoutSettled(payoutId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allPayouts"] });
      qc.invalidateQueries({ queryKey: ["myPayouts"] });
    },
  });
}
