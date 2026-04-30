# COSMETIC CENTER

A complete multi-vendor cosmetics e-commerce platform — Amazon-style marketplace focused on beauty (skincare, makeup, fragrance, haircare, body, tools).

## Stack

- **Frontend**: React + Vite, Wouter (routing), TanStack Query v5, shadcn/ui + Tailwind, react-hook-form + zod
- **Backend**: Express + Passport (local strategy with scrypt), connect-pg-simple sessions
- **Database**: PostgreSQL via Drizzle ORM (`pg` driver)
- **Theme**: Cosmetics rose/plum/cream palette, Playfair Display serif headings + Inter body

## Project Structure

```
shared/schema.ts            # Drizzle tables + Zod insert schemas (full e-commerce model)
server/
  db.ts                     # Drizzle pg client
  auth.ts                   # passport-local + scrypt password hashing
  storage.ts                # IStorage + DatabaseStorage with ProductFilters
  routes.ts                 # All /api routes (auth, products, cart, orders, advisor, ...)
  index.ts / vite.ts        # Express + Vite SSR-style dev wiring (do not modify)
script/seed.ts              # Seed script (categories, vendors, products+variants, reviews, coupons)
client/src/
  App.tsx                   # Wouter routes wrapped in AuthProvider + Layout
  index.css                 # Cosmetics theme tokens (HSL) + @import for Google Fonts FIRST
  hooks/use-auth.tsx        # AuthProvider, useAuth, login/register/logout mutations
  lib/{queryClient, format, utils}
  components/{Header, Footer, ProductCard, ProductGrid, Layout}.tsx
  pages/{Home, Products, ProductDetail, Cart, Checkout, Auth, Wishlist,
         Brands, Advisor, Orders, OrderDetail, Account}.tsx
```

## Key Routes (frontend)

`/`, `/products`, `/category/:slug`, `/brand/:slug`, `/brands`, `/product/:slug`, `/cart`,
`/checkout`, `/auth`, `/wishlist`, `/advisor`, `/orders`, `/orders/:id`, `/account`

## Key API Endpoints

- Auth: `POST /api/auth/{register,login,logout}`, `GET /api/auth/me`
- Catalog: `GET /api/categories`, `GET /api/vendors`, `GET /api/vendors/:slug`,
  `GET /api/products` (filters: q, category, vendor, skinType, concerns, priceMin/Max,
  sort=newest|priceAsc|priceDesc|topRated|bestseller, page, limit),
  `GET /api/products/:slug`, `GET /api/products/:slug/related`,
  `GET /api/products/:slug/reviews`
- Cart: `GET/POST/PATCH/DELETE /api/cart`
- Wishlist: `GET/POST/DELETE /api/wishlist`
- Orders: `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders` (mock checkout)
- Coupons: `GET /api/coupons/:code`
- AI Beauty Advisor: `POST /api/advisor/recommend` (rule-based: skinType + concerns + budget)
- Search: `GET /api/search/suggest?q=`
- Addresses: `GET/POST/PATCH/DELETE /api/addresses`

## Data Model Highlights

- `products` have `categoryId`, `vendorId`, optional `salePrice`, badges (`isNew`,
  `isBestseller`, `isFlashDeal`), `skinTypes[]`, `concerns[]`
- `productVariants`: `variantType` is `'shade'` (with `hexColor`) or `'size'`
  (with `priceAdjustment`)
- `orders` have nested `orderItems` and snapshot of shipping address
- `reviews` track `verifiedPurchase`

## Demo Data (seeded)

- **Users**: `demo` / `demo1234`, `admin` / `admin1234`
- **Categories**: Skincare, Makeup, Fragrance, Haircare, Body Care, Tools & Brushes
- **Vendors**: Velvet & Rose, Lumière Beauty, Maison Aurélien, Pure Botanica, Mane Atelier, Glow Lab
- **Products**: 18 with shade/size variants and image gallery
- **Coupons**: `WELCOME10` (10% off, min $30), `GLOW25` ($25 off min $150), `FREESHIP` ($8 off)

## Development

- Workflow `Start application` runs `npm run dev` (Express + Vite on port 5000)
- DB sync: `npm run db:push --force` (never edit migrations by hand)
- Re-seed: `npx tsx script/seed.ts` (clears + reseeds)
- Required env: `DATABASE_URL` (auto-provisioned), `SESSION_SECRET`

## Conventions

- Wouter v3: `<Link href="..." className="...">label</Link>` (no nested `<a>` tag — Link
  itself renders the anchor)
- Always invalidate TanStack Query cache after mutations using array `queryKey` segments
- All interactive elements have `data-testid` attributes
- Cosmetics theme tokens live in `client/src/index.css` as space-separated HSL (no `hsl()` wrapper)
