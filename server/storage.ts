import {
  users,
  vendors,
  categories,
  products,
  productVariants,
  cartItems,
  wishlistItems,
  addresses,
  orders,
  orderItems,
  reviews,
  coupons,
  type User,
  type InsertUser,
  type Vendor,
  type InsertVendor,
  type Category,
  type InsertCategory,
  type Product,
  type InsertProduct,
  type ProductVariant,
  type InsertProductVariant,
  type CartItem,
  type InsertCartItem,
  type CartItemWithProduct,
  type WishlistItem,
  type InsertWishlistItem,
  type WishlistItemWithProduct,
  type Address,
  type InsertAddress,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type OrderWithItems,
  type Review,
  type InsertReview,
  type ReviewWithUser,
  type Coupon,
  type ProductWithDetails,
} from "@shared/schema";
import { db } from "./db";
import { and, eq, desc, asc, ilike, or, inArray, sql, gte, lte } from "drizzle-orm";

export interface ProductFilters {
  categorySlug?: string;
  vendorSlug?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  skinTypes?: string[];
  concerns?: string[];
  sort?: "newest" | "price_asc" | "price_desc" | "rating" | "popular";
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  flashDeal?: boolean;
  limit?: number;
  offset?: number;
}

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Vendors
  listVendors(): Promise<Vendor[]>;
  getVendor(id: string): Promise<Vendor | undefined>;
  getVendorBySlug(slug: string): Promise<Vendor | undefined>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;

  // Categories
  listCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Products
  listProducts(filters?: ProductFilters): Promise<ProductWithDetails[]>;
  getProduct(id: string): Promise<ProductWithDetails | undefined>;
  getProductBySlug(slug: string): Promise<ProductWithDetails | undefined>;
  getRelatedProducts(productId: string, limit?: number): Promise<ProductWithDetails[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  createProductVariant(variant: InsertProductVariant): Promise<ProductVariant>;

  // Cart
  getCart(userId: string): Promise<CartItemWithProduct[]>;
  addToCart(userId: string, item: InsertCartItem): Promise<CartItem>;
  updateCartItem(userId: string, itemId: string, quantity: number): Promise<CartItem | undefined>;
  removeFromCart(userId: string, itemId: string): Promise<void>;
  clearCart(userId: string): Promise<void>;

  // Wishlist
  getWishlist(userId: string): Promise<WishlistItemWithProduct[]>;
  addToWishlist(userId: string, productId: string): Promise<WishlistItem>;
  removeFromWishlist(userId: string, productId: string): Promise<void>;

  // Addresses
  listAddresses(userId: string): Promise<Address[]>;
  createAddress(userId: string, address: InsertAddress): Promise<Address>;
  deleteAddress(userId: string, addressId: string): Promise<void>;

  // Orders
  listOrders(userId: string): Promise<OrderWithItems[]>;
  getOrder(userId: string, orderId: string): Promise<OrderWithItems | undefined>;
  createOrder(userId: string, order: InsertOrder, items: InsertOrderItem[]): Promise<OrderWithItems>;

  // Reviews
  listReviewsForProduct(productId: string): Promise<ReviewWithUser[]>;
  createReview(userId: string, review: InsertReview): Promise<Review>;

  // Coupons
  getCouponByCode(code: string): Promise<Coupon | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }
  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Vendors
  async listVendors(): Promise<Vendor[]> {
    return db.select().from(vendors).orderBy(desc(vendors.rating));
  }
  async getVendor(id: string): Promise<Vendor | undefined> {
    const [v] = await db.select().from(vendors).where(eq(vendors.id, id));
    return v;
  }
  async getVendorBySlug(slug: string): Promise<Vendor | undefined> {
    const [v] = await db.select().from(vendors).where(eq(vendors.slug, slug));
    return v;
  }
  async createVendor(vendor: InsertVendor): Promise<Vendor> {
    const [v] = await db.insert(vendors).values(vendor).returning();
    return v;
  }

  // Categories
  async listCategories(): Promise<Category[]> {
    return db.select().from(categories).orderBy(asc(categories.displayOrder));
  }
  async getCategory(id: string): Promise<Category | undefined> {
    const [c] = await db.select().from(categories).where(eq(categories.id, id));
    return c;
  }
  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [c] = await db.select().from(categories).where(eq(categories.slug, slug));
    return c;
  }
  async createCategory(category: InsertCategory): Promise<Category> {
    const [c] = await db.insert(categories).values(category).returning();
    return c;
  }

  // Products
  async listProducts(filters: ProductFilters = {}): Promise<ProductWithDetails[]> {
    const conditions: any[] = [];

    if (filters.categorySlug) {
      const cat = await this.getCategoryBySlug(filters.categorySlug);
      if (cat) conditions.push(eq(products.categoryId, cat.id));
      else return [];
    }
    if (filters.vendorSlug) {
      const v = await this.getVendorBySlug(filters.vendorSlug);
      if (v) conditions.push(eq(products.vendorId, v.id));
      else return [];
    }
    if (filters.search) {
      const term = `%${filters.search}%`;
      conditions.push(or(ilike(products.name, term), ilike(products.shortDescription, term))!);
    }
    if (filters.minPrice !== undefined) conditions.push(gte(products.basePrice, String(filters.minPrice)));
    if (filters.maxPrice !== undefined) conditions.push(lte(products.basePrice, String(filters.maxPrice)));
    if (filters.skinTypes?.length) {
      conditions.push(sql`${products.skinTypes} && ${filters.skinTypes}::text[]`);
    }
    if (filters.concerns?.length) {
      conditions.push(sql`${products.concerns} && ${filters.concerns}::text[]`);
    }
    if (filters.featured) conditions.push(eq(products.featured, true));
    if (filters.bestSeller) conditions.push(eq(products.bestSeller, true));
    if (filters.newArrival) conditions.push(eq(products.newArrival, true));
    if (filters.flashDeal) conditions.push(eq(products.flashDeal, true));

    let orderBy;
    switch (filters.sort) {
      case "price_asc": orderBy = asc(products.basePrice); break;
      case "price_desc": orderBy = desc(products.basePrice); break;
      case "rating": orderBy = desc(products.rating); break;
      case "popular": orderBy = desc(products.salesCount); break;
      default: orderBy = desc(products.createdAt);
    }

    const rows = await db.query.products.findMany({
      where: conditions.length ? and(...conditions) : undefined,
      with: { vendor: true, category: true, variants: true },
      orderBy,
      limit: filters.limit ?? 50,
      offset: filters.offset ?? 0,
    });
    return rows as ProductWithDetails[];
  }

  async getProduct(id: string): Promise<ProductWithDetails | undefined> {
    const row = await db.query.products.findFirst({
      where: eq(products.id, id),
      with: { vendor: true, category: true, variants: true },
    });
    return row as ProductWithDetails | undefined;
  }

  async getProductBySlug(slug: string): Promise<ProductWithDetails | undefined> {
    const row = await db.query.products.findFirst({
      where: eq(products.slug, slug),
      with: { vendor: true, category: true, variants: true },
    });
    return row as ProductWithDetails | undefined;
  }

  async getRelatedProducts(productId: string, limit = 4): Promise<ProductWithDetails[]> {
    const product = await this.getProduct(productId);
    if (!product) return [];
    const rows = await db.query.products.findMany({
      where: and(eq(products.categoryId, product.categoryId), sql`${products.id} != ${productId}`),
      with: { vendor: true, category: true, variants: true },
      limit,
    });
    return rows as ProductWithDetails[];
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [p] = await db.insert(products).values(product).returning();
    await db.update(vendors).set({ productCount: sql`${vendors.productCount} + 1` }).where(eq(vendors.id, product.vendorId));
    return p;
  }
  async createProductVariant(variant: InsertProductVariant): Promise<ProductVariant> {
    const [v] = await db.insert(productVariants).values(variant).returning();
    return v;
  }

  // Cart
  async getCart(userId: string): Promise<CartItemWithProduct[]> {
    const rows = await db.query.cartItems.findMany({
      where: eq(cartItems.userId, userId),
      with: { product: true, variant: true },
      orderBy: desc(cartItems.createdAt),
    });
    return rows as CartItemWithProduct[];
  }

  async addToCart(userId: string, item: InsertCartItem): Promise<CartItem> {
    // Check existing item with same product+variant
    const existing = await db.select().from(cartItems).where(
      and(
        eq(cartItems.userId, userId),
        eq(cartItems.productId, item.productId),
        item.variantId ? eq(cartItems.variantId, item.variantId) : sql`${cartItems.variantId} IS NULL`,
      ),
    );
    if (existing.length) {
      const [updated] = await db.update(cartItems)
        .set({ quantity: existing[0].quantity + (item.quantity ?? 1) })
        .where(eq(cartItems.id, existing[0].id))
        .returning();
      return updated;
    }
    const [created] = await db.insert(cartItems).values({ ...item, userId }).returning();
    return created;
  }

  async updateCartItem(userId: string, itemId: string, quantity: number): Promise<CartItem | undefined> {
    const [updated] = await db.update(cartItems)
      .set({ quantity })
      .where(and(eq(cartItems.id, itemId), eq(cartItems.userId, userId)))
      .returning();
    return updated;
  }

  async removeFromCart(userId: string, itemId: string): Promise<void> {
    await db.delete(cartItems).where(and(eq(cartItems.id, itemId), eq(cartItems.userId, userId)));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  // Wishlist
  async getWishlist(userId: string): Promise<WishlistItemWithProduct[]> {
    const rows = await db.query.wishlistItems.findMany({
      where: eq(wishlistItems.userId, userId),
      with: { product: true },
      orderBy: desc(wishlistItems.createdAt),
    });
    return rows as WishlistItemWithProduct[];
  }

  async addToWishlist(userId: string, productId: string): Promise<WishlistItem> {
    const existing = await db.select().from(wishlistItems).where(
      and(eq(wishlistItems.userId, userId), eq(wishlistItems.productId, productId)),
    );
    if (existing.length) return existing[0];
    const [created] = await db.insert(wishlistItems).values({ userId, productId }).returning();
    return created;
  }

  async removeFromWishlist(userId: string, productId: string): Promise<void> {
    await db.delete(wishlistItems).where(
      and(eq(wishlistItems.userId, userId), eq(wishlistItems.productId, productId)),
    );
  }

  // Addresses
  async listAddresses(userId: string): Promise<Address[]> {
    return db.select().from(addresses).where(eq(addresses.userId, userId));
  }
  async createAddress(userId: string, address: InsertAddress): Promise<Address> {
    if (address.isDefault) {
      await db.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId));
    }
    const [a] = await db.insert(addresses).values({ ...address, userId }).returning();
    return a;
  }
  async deleteAddress(userId: string, addressId: string): Promise<void> {
    await db.delete(addresses).where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)));
  }

  // Orders
  async listOrders(userId: string): Promise<OrderWithItems[]> {
    const rows = await db.query.orders.findMany({
      where: eq(orders.userId, userId),
      with: { items: true },
      orderBy: desc(orders.createdAt),
    });
    return rows as OrderWithItems[];
  }

  async getOrder(userId: string, orderId: string): Promise<OrderWithItems | undefined> {
    const row = await db.query.orders.findFirst({
      where: and(eq(orders.id, orderId), eq(orders.userId, userId)),
      with: { items: true },
    });
    return row as OrderWithItems | undefined;
  }

  async createOrder(userId: string, order: InsertOrder, items: InsertOrderItem[]): Promise<OrderWithItems> {
    const orderNumber = `CC-${Date.now().toString(36).toUpperCase()}`;
    const trackingNumber = `TRK${Math.floor(Math.random() * 1e10).toString().padStart(10, "0")}`;
    const estimatedDelivery = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    const [created] = await db.insert(orders).values({
      ...order,
      userId,
      orderNumber,
      trackingNumber,
      estimatedDelivery,
    }).returning();

    if (items.length) {
      await db.insert(orderItems).values(items.map(i => ({ ...i, orderId: created.id })));
    }

    // Update product sales count
    for (const it of items) {
      await db.update(products).set({
        salesCount: sql`${products.salesCount} + ${it.quantity}`,
        stockQuantity: sql`GREATEST(${products.stockQuantity} - ${it.quantity}, 0)`,
      }).where(eq(products.id, it.productId));
    }

    // Award loyalty points (1 per dollar)
    const points = Math.floor(parseFloat(order.total));
    await db.update(users).set({ loyaltyPoints: sql`${users.loyaltyPoints} + ${points}` }).where(eq(users.id, userId));

    const full = await this.getOrder(userId, created.id);
    return full!;
  }

  // Reviews
  async listReviewsForProduct(productId: string): Promise<ReviewWithUser[]> {
    const rows = await db.query.reviews.findMany({
      where: eq(reviews.productId, productId),
      with: { user: { columns: { id: true, fullName: true } } },
      orderBy: desc(reviews.createdAt),
    });
    return rows as ReviewWithUser[];
  }

  async createReview(userId: string, review: InsertReview): Promise<Review> {
    // Check if user purchased this product
    const purchaseCheck = await db.select({ id: orderItems.id })
      .from(orderItems)
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .where(and(eq(orders.userId, userId), eq(orderItems.productId, review.productId)))
      .limit(1);

    const [r] = await db.insert(reviews).values({
      ...review,
      userId,
      verifiedPurchase: purchaseCheck.length > 0,
    }).returning();

    // Recompute product rating + count
    const allReviews = await db.select({ rating: reviews.rating }).from(reviews).where(eq(reviews.productId, review.productId));
    const avg = allReviews.reduce((s, x) => s + x.rating, 0) / allReviews.length;
    await db.update(products).set({
      rating: avg.toFixed(2),
      reviewCount: allReviews.length,
    }).where(eq(products.id, review.productId));

    return r;
  }

  // Coupons
  async getCouponByCode(code: string): Promise<Coupon | undefined> {
    const [c] = await db.select().from(coupons).where(eq(coupons.code, code.toUpperCase()));
    return c;
  }

  // ===== Admin =====

  async listAllOrders(): Promise<(OrderWithItems & { user: { id: string; username: string; email: string; fullName: string } })[]> {
    const rows = await db.query.orders.findMany({
      with: {
        items: true,
        user: { columns: { id: true, username: true, email: true, fullName: true } },
      },
      orderBy: desc(orders.createdAt),
    });
    return rows as any;
  }

  async updateOrderStatus(orderId: string, status: string, trackingNumber?: string | null): Promise<Order | undefined> {
    const updates: Partial<Order> = { status };
    if (trackingNumber !== undefined) updates.trackingNumber = trackingNumber;
    const [u] = await db.update(orders).set(updates).where(eq(orders.id, orderId)).returning();
    return u;
  }

  async listAllUsers(): Promise<Omit<User, "password">[]> {
    const rows = await db.select({
      id: users.id,
      username: users.username,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
      loyaltyPoints: users.loyaltyPoints,
      createdAt: users.createdAt,
    }).from(users).orderBy(desc(users.createdAt));
    return rows;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const [u] = await db.update(products).set(updates).where(eq(products.id, id)).returning();
    return u;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async listAllCoupons(): Promise<Coupon[]> {
    return await db.select().from(coupons).orderBy(desc(coupons.validUntil));
  }

  async createCoupon(data: any): Promise<Coupon> {
    const [c] = await db.insert(coupons).values(data).returning();
    return c;
  }

  async updateCoupon(id: string, updates: any): Promise<Coupon | undefined> {
    const [u] = await db.update(coupons).set(updates).where(eq(coupons.id, id)).returning();
    return u;
  }

  async deleteCoupon(id: string): Promise<void> {
    await db.delete(coupons).where(eq(coupons.id, id));
  }

  async getAdminStats(): Promise<{
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    ordersByStatus: { status: string; count: number }[];
    recentOrders: (Order & { user: { fullName: string } })[];
    topProducts: { id: string; name: string; salesCount: number; primaryImage: string }[];
  }> {
    const [allOrders, allUsers, allProducts, recent, top] = await Promise.all([
      db.select({ total: orders.total, status: orders.status }).from(orders),
      db.select({ count: users.id }).from(users).where(eq(users.role, "customer")),
      db.select({ count: products.id }).from(products),
      db.query.orders.findMany({
        with: { user: { columns: { fullName: true } } },
        orderBy: desc(orders.createdAt),
        limit: 5,
      }),
      db.select({
        id: products.id,
        name: products.name,
        salesCount: products.salesCount,
        primaryImage: products.primaryImage,
      }).from(products).orderBy(desc(products.salesCount)).limit(5),
    ]);

    const statusMap = new Map<string, number>();
    let revenue = 0;
    for (const o of allOrders) {
      revenue += parseFloat(o.total);
      statusMap.set(o.status, (statusMap.get(o.status) ?? 0) + 1);
    }

    return {
      totalRevenue: revenue,
      totalOrders: allOrders.length,
      totalCustomers: allUsers.length,
      totalProducts: allProducts.length,
      ordersByStatus: Array.from(statusMap.entries()).map(([status, count]) => ({ status, count })),
      recentOrders: recent as any,
      topProducts: top,
    };
  }
}

export const storage = new DatabaseStorage();
