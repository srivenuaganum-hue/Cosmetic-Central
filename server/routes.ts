import type { Express, Request, Response } from "express";
import { type Server } from "http";
import passport from "passport";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";
import { storage, type ProductFilters } from "./storage";
import { setupAuth, requireAuth, requireAdmin, hashPassword } from "./auth";
import {
  insertUserSchema,
  insertCartItemSchema,
  insertAddressSchema,
  insertOrderSchema,
  insertOrderItemSchema,
  insertReviewSchema,
  insertProductSchema,
  insertCouponSchema,
} from "@shared/schema";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  setupAuth(app);

  // ---------- Auth ----------
  app.post("/api/auth/register", async (req, res, next) => {
    try {
      const data = insertUserSchema.parse(req.body);
      const existing = await storage.getUserByUsername(data.username);
      if (existing) return res.status(400).json({ message: "Username already taken" });
      const existingEmail = await storage.getUserByEmail(data.email);
      if (existingEmail) return res.status(400).json({ message: "Email already registered" });
      const hashed = await hashPassword(data.password);
      const user = await storage.createUser({ ...data, password: hashed });
      req.login(
        { id: user.id, username: user.username, email: user.email, fullName: user.fullName, role: user.role, loyaltyPoints: user.loyaltyPoints },
        (err) => {
          if (err) return next(err);
          res.status(201).json(req.user);
        },
      );
    } catch (e: any) {
      if (e.name === "ZodError") return res.status(400).json({ message: fromZodError(e).message });
      next(e);
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: Express.User | false, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info?.message || "Invalid credentials" });
      req.login(user, (e) => {
        if (e) return next(e);
        res.json(user);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.json({ ok: true });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    res.json(req.user);
  });

  // ---------- Categories ----------
  app.get("/api/categories", async (_req, res, next) => {
    try { res.json(await storage.listCategories()); } catch (e) { next(e); }
  });
  app.get("/api/categories/:slug", async (req, res, next) => {
    try {
      const c = await storage.getCategoryBySlug(req.params.slug);
      if (!c) return res.status(404).json({ message: "Not found" });
      res.json(c);
    } catch (e) { next(e); }
  });

  // ---------- Vendors ----------
  app.get("/api/vendors", async (_req, res, next) => {
    try { res.json(await storage.listVendors()); } catch (e) { next(e); }
  });
  app.get("/api/vendors/:slug", async (req, res, next) => {
    try {
      const v = await storage.getVendorBySlug(req.params.slug);
      if (!v) return res.status(404).json({ message: "Not found" });
      res.json(v);
    } catch (e) { next(e); }
  });

  // ---------- Products ----------
  app.get("/api/products", async (req, res, next) => {
    try {
      const q = req.query;
      const filters: ProductFilters = {
        categorySlug: q.category as string | undefined,
        vendorSlug: q.vendor as string | undefined,
        search: q.search as string | undefined,
        minPrice: q.minPrice ? Number(q.minPrice) : undefined,
        maxPrice: q.maxPrice ? Number(q.maxPrice) : undefined,
        skinTypes: q.skinTypes ? String(q.skinTypes).split(",") : undefined,
        concerns: q.concerns ? String(q.concerns).split(",") : undefined,
        sort: q.sort as ProductFilters["sort"],
        featured: q.featured === "true",
        bestSeller: q.bestSeller === "true",
        newArrival: q.newArrival === "true",
        flashDeal: q.flashDeal === "true",
        limit: q.limit ? Number(q.limit) : 50,
      };
      res.json(await storage.listProducts(filters));
    } catch (e) { next(e); }
  });

  app.get("/api/products/:slug", async (req, res, next) => {
    try {
      const p = await storage.getProductBySlug(req.params.slug);
      if (!p) return res.status(404).json({ message: "Not found" });
      res.json(p);
    } catch (e) { next(e); }
  });

  app.get("/api/products/:slug/related", async (req, res, next) => {
    try {
      const p = await storage.getProductBySlug(req.params.slug);
      if (!p) return res.status(404).json({ message: "Not found" });
      res.json(await storage.getRelatedProducts(p.id));
    } catch (e) { next(e); }
  });

  app.get("/api/products/:slug/reviews", async (req, res, next) => {
    try {
      const p = await storage.getProductBySlug(req.params.slug);
      if (!p) return res.status(404).json({ message: "Not found" });
      res.json(await storage.listReviewsForProduct(p.id));
    } catch (e) { next(e); }
  });

  app.post("/api/products/:slug/reviews", requireAuth, async (req, res, next) => {
    try {
      const p = await storage.getProductBySlug(req.params.slug);
      if (!p) return res.status(404).json({ message: "Not found" });
      const data = insertReviewSchema.parse({ ...req.body, productId: p.id });
      const r = await storage.createReview(req.user!.id, data);
      res.status(201).json(r);
    } catch (e: any) {
      if (e.name === "ZodError") return res.status(400).json({ message: fromZodError(e).message });
      next(e);
    }
  });

  // ---------- Cart ----------
  app.get("/api/cart", requireAuth, async (req, res, next) => {
    try { res.json(await storage.getCart(req.user!.id)); } catch (e) { next(e); }
  });

  app.post("/api/cart", requireAuth, async (req, res, next) => {
    try {
      const data = insertCartItemSchema.parse(req.body);
      res.json(await storage.addToCart(req.user!.id, data));
    } catch (e: any) {
      if (e.name === "ZodError") return res.status(400).json({ message: fromZodError(e).message });
      next(e);
    }
  });

  app.patch("/api/cart/:id", requireAuth, async (req, res, next) => {
    try {
      const { quantity } = z.object({ quantity: z.number().int().min(1) }).parse(req.body);
      const updated = await storage.updateCartItem(req.user!.id, req.params.id, quantity);
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch (e: any) {
      if (e.name === "ZodError") return res.status(400).json({ message: fromZodError(e).message });
      next(e);
    }
  });

  app.delete("/api/cart/:id", requireAuth, async (req, res, next) => {
    try { await storage.removeFromCart(req.user!.id, req.params.id); res.json({ ok: true }); } catch (e) { next(e); }
  });

  app.delete("/api/cart", requireAuth, async (req, res, next) => {
    try { await storage.clearCart(req.user!.id); res.json({ ok: true }); } catch (e) { next(e); }
  });

  // ---------- Wishlist ----------
  app.get("/api/wishlist", requireAuth, async (req, res, next) => {
    try { res.json(await storage.getWishlist(req.user!.id)); } catch (e) { next(e); }
  });

  app.post("/api/wishlist", requireAuth, async (req, res, next) => {
    try {
      const { productId } = z.object({ productId: z.string() }).parse(req.body);
      res.json(await storage.addToWishlist(req.user!.id, productId));
    } catch (e: any) {
      if (e.name === "ZodError") return res.status(400).json({ message: fromZodError(e).message });
      next(e);
    }
  });

  app.delete("/api/wishlist/:productId", requireAuth, async (req, res, next) => {
    try { await storage.removeFromWishlist(req.user!.id, req.params.productId); res.json({ ok: true }); } catch (e) { next(e); }
  });

  // ---------- Addresses ----------
  app.get("/api/addresses", requireAuth, async (req, res, next) => {
    try { res.json(await storage.listAddresses(req.user!.id)); } catch (e) { next(e); }
  });

  app.post("/api/addresses", requireAuth, async (req, res, next) => {
    try {
      const data = insertAddressSchema.parse(req.body);
      res.status(201).json(await storage.createAddress(req.user!.id, data));
    } catch (e: any) {
      if (e.name === "ZodError") return res.status(400).json({ message: fromZodError(e).message });
      next(e);
    }
  });

  app.delete("/api/addresses/:id", requireAuth, async (req, res, next) => {
    try { await storage.deleteAddress(req.user!.id, req.params.id); res.json({ ok: true }); } catch (e) { next(e); }
  });

  // ---------- Orders ----------
  app.get("/api/orders", requireAuth, async (req, res, next) => {
    try { res.json(await storage.listOrders(req.user!.id)); } catch (e) { next(e); }
  });

  app.get("/api/orders/:id", requireAuth, async (req, res, next) => {
    try {
      const o = await storage.getOrder(req.user!.id, req.params.id);
      if (!o) return res.status(404).json({ message: "Not found" });
      res.json(o);
    } catch (e) { next(e); }
  });

  const checkoutSchema = z.object({
    order: insertOrderSchema,
    items: z.array(insertOrderItemSchema).min(1),
  });

  app.post("/api/orders", requireAuth, async (req, res, next) => {
    try {
      const data = checkoutSchema.parse(req.body);
      const order = await storage.createOrder(req.user!.id, data.order, data.items);
      await storage.clearCart(req.user!.id);
      res.status(201).json(order);
    } catch (e: any) {
      if (e.name === "ZodError") return res.status(400).json({ message: fromZodError(e).message });
      next(e);
    }
  });

  // ---------- Coupons ----------
  app.get("/api/coupons/:code", async (req, res, next) => {
    try {
      const c = await storage.getCouponByCode(req.params.code);
      if (!c || !c.isActive || c.validUntil < new Date()) {
        return res.status(404).json({ message: "Invalid or expired coupon" });
      }
      res.json(c);
    } catch (e) { next(e); }
  });

  // ---------- AI Beauty Advisor (rule-based) ----------
  const advisorSchema = z.object({
    skinType: z.string().optional(),
    concerns: z.array(z.string()).optional(),
    budget: z.number().optional(),
    question: z.string().optional(),
  });

  app.post("/api/advisor/recommend", async (req, res, next) => {
    try {
      const data = advisorSchema.parse(req.body);
      const products = await storage.listProducts({
        skinTypes: data.skinType ? [data.skinType] : undefined,
        concerns: data.concerns,
        maxPrice: data.budget,
        sort: "rating",
        limit: 6,
      });

      const tips: string[] = [];
      if (data.skinType === "Dry") tips.push("Look for hyaluronic acid and ceramides to lock in moisture.");
      if (data.skinType === "Oily") tips.push("Niacinamide and salicylic acid help control oil and minimize pores.");
      if (data.skinType === "Sensitive") tips.push("Avoid fragrances and stick to gentle, hypoallergenic formulas.");
      if (data.skinType === "Combination") tips.push("Use lightweight gel moisturizers and target oily areas separately.");
      if (data.concerns?.includes("Anti-aging")) tips.push("Retinol and peptides are gold-standard for firming and reducing fine lines.");
      if (data.concerns?.includes("Acne")) tips.push("Salicylic acid cleansers paired with non-comedogenic moisturizers work best.");
      if (data.concerns?.includes("Dark Spots")) tips.push("Vitamin C in the morning brightens and fades hyperpigmentation.");
      if (data.concerns?.includes("Dryness")) tips.push("Layer a hydrating serum under a rich cream for max moisture.");
      if (!tips.length) tips.push("Build a simple routine: cleanse, treat, moisturize, and always wear SPF.");

      let answer = `Based on your profile, here are my top picks. ${tips.join(" ")}`;
      if (data.question) {
        answer = `Great question! ${tips.join(" ")} I've handpicked these products that match what you're looking for.`;
      }

      res.json({ answer, tips, recommendations: products });
    } catch (e: any) {
      if (e.name === "ZodError") return res.status(400).json({ message: fromZodError(e).message });
      next(e);
    }
  });

  // ---------- Search autocomplete ----------
  app.get("/api/search/suggest", async (req, res, next) => {
    try {
      const q = String(req.query.q || "").trim();
      if (!q) return res.json({ products: [], categories: [], vendors: [] });
      const [products, allCats, allVendors] = await Promise.all([
        storage.listProducts({ search: q, limit: 5 }),
        storage.listCategories(),
        storage.listVendors(),
      ]);
      const lower = q.toLowerCase();
      res.json({
        products: products.map(p => ({ id: p.id, slug: p.slug, name: p.name, primaryImage: p.primaryImage, basePrice: p.basePrice })),
        categories: allCats.filter(c => c.name.toLowerCase().includes(lower)).slice(0, 4),
        vendors: allVendors.filter(v => v.brandName.toLowerCase().includes(lower)).slice(0, 4),
      });
    } catch (e) { next(e); }
  });

  // ---------- Admin ----------
  app.get("/api/admin/stats", requireAdmin, async (_req, res, next) => {
    try { res.json(await storage.getAdminStats()); } catch (e) { next(e); }
  });

  app.get("/api/admin/orders", requireAdmin, async (_req, res, next) => {
    try { res.json(await storage.listAllOrders()); } catch (e) { next(e); }
  });

  app.patch("/api/admin/orders/:id", requireAdmin, async (req, res, next) => {
    try {
      const { status, trackingNumber } = z.object({
        status: z.enum(["processing", "shipped", "delivered", "cancelled"]),
        trackingNumber: z.string().nullable().optional(),
      }).parse(req.body);
      const u = await storage.updateOrderStatus(req.params.id, status, trackingNumber);
      if (!u) return res.status(404).json({ message: "Not found" });
      res.json(u);
    } catch (e: any) {
      if (e.name === "ZodError") return res.status(400).json({ message: fromZodError(e).message });
      next(e);
    }
  });

  app.get("/api/admin/users", requireAdmin, async (_req, res, next) => {
    try { res.json(await storage.listAllUsers()); } catch (e) { next(e); }
  });

  app.patch("/api/admin/products/:id", requireAdmin, async (req, res, next) => {
    try {
      const data = insertProductSchema.partial().parse(req.body);
      const u = await storage.updateProduct(req.params.id, data);
      if (!u) return res.status(404).json({ message: "Not found" });
      res.json(u);
    } catch (e: any) {
      if (e.name === "ZodError") return res.status(400).json({ message: fromZodError(e).message });
      next(e);
    }
  });

  app.delete("/api/admin/products/:id", requireAdmin, async (req, res, next) => {
    try { await storage.deleteProduct(req.params.id); res.json({ ok: true }); } catch (e) { next(e); }
  });

  app.get("/api/admin/coupons", requireAdmin, async (_req, res, next) => {
    try { res.json(await storage.listAllCoupons()); } catch (e) { next(e); }
  });

  app.post("/api/admin/coupons", requireAdmin, async (req, res, next) => {
    try {
      const data = insertCouponSchema.parse({
        ...req.body,
        validUntil: new Date(req.body.validUntil),
        code: String(req.body.code || "").toUpperCase(),
      });
      res.status(201).json(await storage.createCoupon(data));
    } catch (e: any) {
      if (e.name === "ZodError") return res.status(400).json({ message: fromZodError(e).message });
      next(e);
    }
  });

  app.patch("/api/admin/coupons/:id", requireAdmin, async (req, res, next) => {
    try {
      const body = { ...req.body };
      if (body.validUntil) body.validUntil = new Date(body.validUntil);
      if (body.code) body.code = String(body.code).toUpperCase();
      const u = await storage.updateCoupon(req.params.id, body);
      if (!u) return res.status(404).json({ message: "Not found" });
      res.json(u);
    } catch (e) { next(e); }
  });

  app.delete("/api/admin/coupons/:id", requireAdmin, async (req, res, next) => {
    try { await storage.deleteCoupon(req.params.id); res.json({ ok: true }); } catch (e) { next(e); }
  });

  return httpServer;
}
