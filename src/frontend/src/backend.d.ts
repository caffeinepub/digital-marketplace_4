import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface SellerProfile {
    id: Principal;
    totalOwedCommission: bigint;
    name: string;
    totalEarned: bigint;
    description: string;
    registeredAt: bigint;
}
export interface Product {
    id: string;
    status: Variant_pending_approved_rejected;
    name: string;
    createdAt: bigint;
    description: string;
    category: string;
    sellerId: Principal;
    price: bigint;
    fileKey: string;
}
export interface PayoutRecord {
    id: string;
    status: Variant_settled_pending;
    createdAt: bigint;
    sellerId: Principal;
    amount: bigint;
}
export interface UploadProductInput {
    name: string;
    description: string;
    category: string;
    price: bigint;
    fileKey: string;
}
export interface Sale {
    id: string;
    commission: bigint;
    productId: string;
    buyerId: Principal;
    timestamp: bigint;
    salePrice: bigint;
    sellerPayout: bigint;
    sellerId: Principal;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_pending_approved_rejected {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum Variant_settled_pending {
    settled = "settled",
    pending = "pending"
}
export interface backendInterface {
    approveProduct(productId: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPayoutRecord(sellerId: Principal, amount: bigint): Promise<PayoutRecord>;
    deleteProduct(productId: string): Promise<void>;
    getAllPayouts(): Promise<Array<PayoutRecord>>;
    getAllProducts(): Promise<Array<Product>>;
    getAllSales(): Promise<Array<Sale>>;
    getAllSellers(): Promise<Array<SellerProfile>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyEarnings(): Promise<{
        totalOwedCommission: bigint;
        totalEarned: bigint;
        pendingPayouts: bigint;
    }>;
    getMyPayouts(): Promise<Array<PayoutRecord>>;
    getMyProducts(): Promise<Array<Product>>;
    getMyPurchases(): Promise<Array<Sale>>;
    getMySellerProfile(): Promise<SellerProfile | null>;
    getProduct(productId: string): Promise<Product | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isAdmin(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    isSeller(): Promise<boolean>;
    listApprovedProducts(): Promise<Array<Product>>;
    markPayoutSettled(payoutId: string): Promise<void>;
    purchaseProduct(productId: string): Promise<Sale>;
    registerAdmin(): Promise<void>;
    registerAsSeller(name: string, description: string): Promise<SellerProfile>;
    rejectProduct(productId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    uploadProduct(input: UploadProductInput): Promise<Product>;
}
