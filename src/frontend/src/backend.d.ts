import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Category {
    id: CategoryId;
    name: string;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface RestaurantUser {
    name: string;
    isAdmin: boolean;
}
export interface OrderItem {
    quantity: bigint;
    unitPrice: bigint;
    menuItemId: MenuItemId;
}
export interface Order {
    id: OrderId;
    status: OrderStatus;
    totalAmount: bigint;
    caller: Principal;
    items: Array<OrderItem>;
    paymentIntentId: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface MenuItem {
    id: MenuItemId;
    categoryId: CategoryId;
    name: string;
    description: string;
    available: boolean;
    price: bigint;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export type MenuItemId = bigint;
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type CategoryId = bigint;
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export type OrderId = bigint;
export interface UserProfile {
    name: string;
}
export enum OrderStatus {
    preparing = "preparing",
    cancelled = "cancelled",
    pending = "pending",
    delivered = "delivered",
    ready = "ready"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCategory(name: string): Promise<Category>;
    addMenuItem(name: string, description: string, price: bigint, categoryId: CategoryId, available: boolean): Promise<MenuItem>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    deleteCategory(id: CategoryId): Promise<void>;
    deleteMenuItem(id: MenuItemId): Promise<void>;
    getAllOrders(): Promise<Array<Order>>;
    getCallerOrders(): Promise<Array<Order>>;
    getCallerRestaurantUser(): Promise<RestaurantUser>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCategories(): Promise<Array<Category>>;
    getCategory(id: CategoryId): Promise<Category>;
    getMenuItem(id: MenuItemId): Promise<MenuItem>;
    getMenuItems(): Promise<Array<MenuItem>>;
    getOrder(orderId: OrderId): Promise<Order>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    makeAdmin(userPrincipal: Principal): Promise<void>;
    placeOrder(items: Array<OrderItem>, totalAmount: bigint, paymentIntentId: string): Promise<Order>;
    registerUser(name: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    seed(): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    testPing(): Promise<string>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateCategory(id: CategoryId, name: string): Promise<void>;
    updateMenuItem(id: MenuItemId, name: string, description: string, price: bigint, categoryId: CategoryId, available: boolean): Promise<void>;
    updateOrderStatus(orderId: OrderId, status: OrderStatus): Promise<void>;
}
