import { db, pool } from "../server/db";
import { hashPassword } from "../server/auth";
import {
  users, vendors, categories, products, productVariants, reviews, coupons,
} from "../shared/schema";
import { sql } from "drizzle-orm";

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await db.execute(sql`TRUNCATE TABLE reviews, order_items, orders, cart_items, wishlist_items, addresses, product_variants, products, vendors, categories, coupons, users RESTART IDENTITY CASCADE`);

  // ---------- Users ----------
  const [demoUser] = await db.insert(users).values({
    username: "demo",
    email: "demo@cosmeticcenter.com",
    fullName: "Demo Customer",
    password: await hashPassword("demo1234"),
    role: "customer",
    loyaltyPoints: 350,
  }).returning();

  await db.insert(users).values({
    username: "admin",
    email: "admin@cosmeticcenter.com",
    fullName: "Admin User",
    password: await hashPassword("admin1234"),
    role: "admin",
  });

  // ---------- Categories ----------
  const categoryData = [
    { name: "Skincare", slug: "skincare", description: "Cleansers, serums, moisturizers, and treatments for radiant skin", imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800", displayOrder: 1 },
    { name: "Makeup", slug: "makeup", description: "Foundations, lipsticks, eyeshadows, and full beauty looks", imageUrl: "https://images.unsplash.com/photo-1522335789203-aaa2f6e3ec53?w=800", displayOrder: 2 },
    { name: "Fragrance", slug: "fragrance", description: "Perfumes, eau de toilette, and luxurious body mists", imageUrl: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=800", displayOrder: 3 },
    { name: "Haircare", slug: "haircare", description: "Shampoos, conditioners, masks, and styling essentials", imageUrl: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=800", displayOrder: 4 },
    { name: "Body Care", slug: "body-care", description: "Body washes, lotions, scrubs, and indulgent self-care", imageUrl: "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=800", displayOrder: 5 },
    { name: "Tools & Brushes", slug: "tools-brushes", description: "Professional makeup brushes, sponges, and beauty devices", imageUrl: "https://images.unsplash.com/photo-1583241800698-9c2e3df9d04c?w=800", displayOrder: 6 },
  ];
  const cats = await db.insert(categories).values(categoryData).returning();
  const catBy = Object.fromEntries(cats.map(c => [c.slug, c]));

  // ---------- Vendors ----------
  const vendorData = [
    {
      brandName: "Lumière Beauty",
      slug: "lumiere-beauty",
      tagline: "Luxury skincare for radiant skin",
      description: "Crafted in Paris with botanical extracts and clinical-grade actives.",
      logoUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=200",
      bannerUrl: "https://images.unsplash.com/photo-1556228852-80b6e5eeff06?w=1600",
      story: "Founded by dermatologist Dr. Camille Roux in 2018, Lumière Beauty marries French elegance with science-backed formulas. Every product is cruelty-free and made in small batches in our Provence laboratory.",
      verified: true,
      rating: "4.8",
    },
    {
      brandName: "Velvet & Rose",
      slug: "velvet-rose",
      tagline: "Bold makeup for every mood",
      description: "Pigment-rich, long-wearing makeup created by professional artists.",
      logoUrl: "https://images.unsplash.com/photo-1631214524020-3c8167274cf6?w=200",
      bannerUrl: "https://images.unsplash.com/photo-1583241800698-9c2e3df9d04c?w=1600",
      story: "Born backstage at New York Fashion Week, Velvet & Rose is the cult-favorite of MUAs everywhere. Every shade is designed to flatter all skin tones and last from sunrise to last call.",
      verified: true,
      rating: "4.9",
    },
    {
      brandName: "Pure Botanica",
      slug: "pure-botanica",
      tagline: "Clean, conscious, beautifully effective",
      description: "100% vegan and reef-safe formulas with organic plant actives.",
      logoUrl: "https://images.unsplash.com/photo-1601412436009-d964bd02edbc?w=200",
      bannerUrl: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=1600",
      story: "Grown in our regenerative farm in Costa Rica, every ingredient is traceable from seed to bottle. We give 1% of profits to ocean conservation.",
      verified: true,
      rating: "4.7",
    },
    {
      brandName: "Maison Aurélien",
      slug: "maison-aurelien",
      tagline: "Niche fragrances, unforgettable signatures",
      description: "Handcrafted perfumes from the heart of Grasse, France.",
      logoUrl: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=200",
      bannerUrl: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=1600",
      story: "Master perfumer Aurélien Marchand spent two decades training under the great noses of Grasse before launching his namesake house in 2020. Each fragrance is bottled by hand.",
      verified: true,
      rating: "4.9",
    },
    {
      brandName: "Sōlin Hair",
      slug: "solin-hair",
      tagline: "Salon-grade haircare for every texture",
      description: "Expert formulas developed with celebrity stylists.",
      logoUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=200",
      bannerUrl: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=1600",
      story: "Co-founded by celebrity stylist Mei Chen, Sōlin delivers the salon experience at home. From kinks to coils to straight strands, our formulas are inclusive and high-performing.",
      verified: true,
      rating: "4.6",
    },
    {
      brandName: "Glow Lab",
      slug: "glow-lab",
      tagline: "Science-backed skin solutions",
      description: "Clinical actives at accessible prices, no fluff.",
      logoUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200",
      bannerUrl: "https://images.unsplash.com/photo-1570554886111-e80fcca6a029?w=1600",
      story: "We believe great skincare shouldn't break the bank. Our minimalist formulas focus on proven actives at clinically effective concentrations.",
      verified: true,
      rating: "4.5",
    },
  ];
  const vens = await db.insert(vendors).values(vendorData).returning();
  const venBy = Object.fromEntries(vens.map(v => [v.slug, v]));

  // ---------- Products ----------
  type ProdSeed = {
    vendorSlug: string;
    categorySlug: string;
    name: string;
    slug: string;
    shortDescription: string;
    description: string;
    ingredients: string;
    howToUse: string;
    benefits: string[];
    skinTypes: string[];
    concerns: string[];
    basePrice: string;
    discountPercentage?: number;
    sku: string;
    stockQuantity: number;
    primaryImage: string;
    galleryImages: string[];
    featured?: boolean;
    bestSeller?: boolean;
    newArrival?: boolean;
    flashDeal?: boolean;
    rating?: string;
    reviewCount?: number;
    salesCount?: number;
    variants?: Array<{ variantType: string; name: string; hexColor?: string; priceAdjustment?: string; stockQuantity: number; imageUrl?: string }>;
  };

  const productSeeds: ProdSeed[] = [
    // SKINCARE
    {
      vendorSlug: "lumiere-beauty", categorySlug: "skincare",
      name: "Radiance Vitamin C Serum", slug: "radiance-vitamin-c-serum",
      shortDescription: "15% L-Ascorbic Acid brightening serum for visibly luminous skin",
      description: "A powerhouse antioxidant serum that brightens dull skin, fades dark spots, and shields against environmental aggressors. Formulated with stabilized 15% L-Ascorbic Acid, ferulic acid, and vitamin E for maximum potency.",
      ingredients: "Aqua, L-Ascorbic Acid (15%), Glycerin, Propylene Glycol, Ferulic Acid, Tocopherol, Hyaluronic Acid, Sodium Hyaluronate",
      howToUse: "Apply 3-4 drops to clean, dry face every morning before moisturizer and SPF.",
      benefits: ["Brightens skin", "Fades dark spots", "Anti-aging", "Antioxidant protection"],
      skinTypes: ["All", "Dry", "Combination", "Normal"],
      concerns: ["Dark Spots", "Anti-aging", "Dullness"],
      basePrice: "62.00", discountPercentage: 15,
      sku: "LB-VCS-30", stockQuantity: 124,
      primaryImage: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800", "https://images.unsplash.com/photo-1570554886111-e80fcca6a029?w=800"],
      featured: true, bestSeller: true, rating: "4.85", reviewCount: 1247, salesCount: 4231,
      variants: [
        { variantType: "size", name: "30ml", stockQuantity: 80 },
        { variantType: "size", name: "50ml", priceAdjustment: "20.00", stockQuantity: 44 },
      ],
    },
    {
      vendorSlug: "glow-lab", categorySlug: "skincare",
      name: "Hyaluronic Acid Hydra-Boost", slug: "hyaluronic-acid-hydra-boost",
      shortDescription: "Multi-molecular hyaluronic acid for deep, long-lasting hydration",
      description: "Five molecular weights of hyaluronic acid penetrate every layer of skin, plumping fine lines and delivering all-day hydration without heaviness.",
      ingredients: "Aqua, Sodium Hyaluronate (multi-weight), Glycerin, Niacinamide, Panthenol, Allantoin",
      howToUse: "Apply morning and evening to slightly damp skin. Follow with moisturizer.",
      benefits: ["Deep hydration", "Plumps fine lines", "Smoothing"],
      skinTypes: ["All", "Dry", "Sensitive", "Oily"],
      concerns: ["Dryness", "Anti-aging", "Dullness"],
      basePrice: "28.00",
      sku: "GL-HHB-30", stockQuantity: 200,
      primaryImage: "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800"],
      bestSeller: true, rating: "4.70", reviewCount: 892, salesCount: 3104,
    },
    {
      vendorSlug: "pure-botanica", categorySlug: "skincare",
      name: "Rose Quartz Gentle Cleanser", slug: "rose-quartz-gentle-cleanser",
      shortDescription: "Creamy non-stripping cleanser with rose extract",
      description: "A milky, low-foaming cleanser that melts away makeup and impurities without disturbing your skin barrier. Infused with Bulgarian rose water and oat extract.",
      ingredients: "Aqua, Rosa Damascena Flower Water, Coco-Glucoside, Oat Extract, Glycerin, Aloe Vera",
      howToUse: "Massage onto damp skin morning and night. Rinse with lukewarm water.",
      benefits: ["Gentle cleansing", "Soothing", "Hydrating"],
      skinTypes: ["All", "Sensitive", "Dry", "Normal"],
      concerns: ["Dryness", "Sensitivity"],
      basePrice: "32.00",
      sku: "PB-RQC-150", stockQuantity: 156,
      primaryImage: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1601412436009-d964bd02edbc?w=800"],
      newArrival: true, rating: "4.65", reviewCount: 423, salesCount: 1289,
    },
    {
      vendorSlug: "lumiere-beauty", categorySlug: "skincare",
      name: "Nuit Repair Retinol Cream", slug: "nuit-repair-retinol-cream",
      shortDescription: "0.5% encapsulated retinol night cream",
      description: "Wake up to visibly smoother, firmer skin. Time-released retinol works overnight to reduce fine lines, even tone, and refine texture without irritation.",
      ingredients: "Aqua, Retinol (0.5%), Squalane, Bakuchiol, Niacinamide, Ceramides, Peptides",
      howToUse: "Apply pea-sized amount at night, 2-3 nights per week to start. Always wear SPF the next morning.",
      benefits: ["Anti-aging", "Smooths texture", "Firms skin"],
      skinTypes: ["Normal", "Dry", "Combination"],
      concerns: ["Anti-aging", "Dark Spots", "Dullness"],
      basePrice: "84.00", discountPercentage: 20,
      sku: "LB-NRC-50", stockQuantity: 67,
      primaryImage: "https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1612817288484-6f916006741a?w=800"],
      featured: true, flashDeal: true, rating: "4.90", reviewCount: 678, salesCount: 2104,
    },
    {
      vendorSlug: "glow-lab", categorySlug: "skincare",
      name: "Niacinamide 10% + Zinc Serum", slug: "niacinamide-10-zinc-serum",
      shortDescription: "Pore-minimizing serum for clear, balanced skin",
      description: "High-strength niacinamide paired with zinc PCA visibly reduces pore appearance, controls oil, and balances breakout-prone skin.",
      ingredients: "Aqua, Niacinamide (10%), Zinc PCA (1%), Glycerin, Tamarind Seed Extract",
      howToUse: "Apply morning and evening to clean skin before heavier creams.",
      benefits: ["Minimizes pores", "Controls oil", "Evens tone"],
      skinTypes: ["Oily", "Combination", "Acne-prone"],
      concerns: ["Acne", "Pores", "Dark Spots"],
      basePrice: "12.00",
      sku: "GL-NZS-30", stockQuantity: 312,
      primaryImage: "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1570554886111-e80fcca6a029?w=800"],
      bestSeller: true, flashDeal: true, rating: "4.55", reviewCount: 2341, salesCount: 8902,
    },
    {
      vendorSlug: "pure-botanica", categorySlug: "skincare",
      name: "Sea Kelp Hydrating Mask", slug: "sea-kelp-hydrating-mask",
      shortDescription: "Cooling overnight gel mask with marine actives",
      description: "Drench your skin in moisture overnight. Sea kelp, snow mushroom, and electrolytes flood skin with hydration for a dewy morning glow.",
      ingredients: "Aqua, Sea Kelp Extract, Snow Mushroom Polysaccharides, Hyaluronic Acid, Aloe",
      howToUse: "Apply a generous layer 2-3 times per week before bed. Rinse in the morning.",
      benefits: ["Deep hydration", "Plumps", "Calming"],
      skinTypes: ["All", "Dry", "Sensitive"],
      concerns: ["Dryness", "Dullness"],
      basePrice: "38.00",
      sku: "PB-SKM-100", stockQuantity: 89,
      primaryImage: "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1556228852-80b6e5eeff06?w=800"],
      newArrival: true, rating: "4.60", reviewCount: 167, salesCount: 543,
    },

    // MAKEUP
    {
      vendorSlug: "velvet-rose", categorySlug: "makeup",
      name: "Velvet Matte Liquid Lipstick", slug: "velvet-matte-liquid-lipstick",
      shortDescription: "12-hour wear matte lipstick that never feels dry",
      description: "The cult-favorite liquid lip that started it all. Whipped, mousse-like texture glides on smooth and dries to a comfortable matte finish that lasts through dinner, drinks, and dancing.",
      ingredients: "Isododecane, Dimethicone, Trimethylsiloxysilicate, Pigments, Vitamin E",
      howToUse: "Apply to clean, dry lips starting from the center. Let dry for 60 seconds for best wear.",
      benefits: ["Long-wearing", "Comfortable matte", "Pigmented"],
      skinTypes: ["All"],
      concerns: [],
      basePrice: "26.00",
      sku: "VR-VML", stockQuantity: 450,
      primaryImage: "https://images.unsplash.com/photo-1631214524020-3c8167274cf6?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1583241800698-9c2e3df9d04c?w=800", "https://images.unsplash.com/photo-1522335789203-aaa2f6e3ec53?w=800"],
      featured: true, bestSeller: true, rating: "4.92", reviewCount: 5621, salesCount: 18402,
      variants: [
        { variantType: "shade", name: "Bare Honey", hexColor: "#C68F6B", stockQuantity: 67 },
        { variantType: "shade", name: "Rosé All Day", hexColor: "#C5747D", stockQuantity: 89 },
        { variantType: "shade", name: "Cherry Bomb", hexColor: "#A91E22", stockQuantity: 102 },
        { variantType: "shade", name: "Plum Noir", hexColor: "#5C2A3E", stockQuantity: 76 },
        { variantType: "shade", name: "Nude Mocha", hexColor: "#8B5E3C", stockQuantity: 116 },
      ],
    },
    {
      vendorSlug: "velvet-rose", categorySlug: "makeup",
      name: "Second-Skin Foundation", slug: "second-skin-foundation",
      shortDescription: "Buildable medium coverage foundation in 40 shades",
      description: "A weightless serum-foundation hybrid that looks like skin only better. Buildable medium coverage with a satin finish, infused with hyaluronic acid for all-day comfort.",
      ingredients: "Aqua, Cyclopentasiloxane, Glycerin, Hyaluronic Acid, Pigments, Niacinamide",
      howToUse: "Apply with brush, sponge, or fingertips. Build coverage as needed.",
      benefits: ["Natural finish", "Hydrating", "All-day wear"],
      skinTypes: ["All"],
      concerns: [],
      basePrice: "42.00",
      sku: "VR-SSF-30", stockQuantity: 378,
      primaryImage: "https://images.unsplash.com/photo-1522335789203-aaa2f6e3ec53?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1631214524020-3c8167274cf6?w=800"],
      featured: true, bestSeller: true, rating: "4.78", reviewCount: 3401, salesCount: 12503,
      variants: [
        { variantType: "shade", name: "Porcelain 100", hexColor: "#F4DCC4", stockQuantity: 32 },
        { variantType: "shade", name: "Light 200", hexColor: "#EAC79F", stockQuantity: 41 },
        { variantType: "shade", name: "Beige 300", hexColor: "#D4A77A", stockQuantity: 56 },
        { variantType: "shade", name: "Honey 400", hexColor: "#B98760", stockQuantity: 48 },
        { variantType: "shade", name: "Caramel 500", hexColor: "#8E5C3F", stockQuantity: 39 },
        { variantType: "shade", name: "Espresso 600", hexColor: "#5B3724", stockQuantity: 27 },
        { variantType: "shade", name: "Cocoa 700", hexColor: "#3E2317", stockQuantity: 22 },
      ],
    },
    {
      vendorSlug: "velvet-rose", categorySlug: "makeup",
      name: "Sunset Glow Eyeshadow Palette", slug: "sunset-glow-eyeshadow-palette",
      shortDescription: "12 highly pigmented warm-toned shadows in mattes & shimmers",
      description: "From soft golden champagne to deep burnt sienna, this palette takes you from desk to dinner. Buttery formula blends like a dream and locks in for hours.",
      ingredients: "Talc, Mica, Pigments, Squalane, Boron Nitride, Vitamin E",
      howToUse: "Use included brush to layer shades. Wet the brush for more intense application.",
      benefits: ["Highly pigmented", "Blendable", "Long-wearing"],
      skinTypes: ["All"],
      concerns: [],
      basePrice: "58.00", discountPercentage: 10,
      sku: "VR-SGP", stockQuantity: 156,
      primaryImage: "https://images.unsplash.com/photo-1583241800698-9c2e3df9d04c?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1631214524020-3c8167274cf6?w=800"],
      bestSeller: true, rating: "4.81", reviewCount: 1876, salesCount: 6234,
    },
    {
      vendorSlug: "velvet-rose", categorySlug: "makeup",
      name: "High-Definition Mascara", slug: "high-definition-mascara",
      shortDescription: "Volumizing & lengthening mascara, no clumps",
      description: "The mascara MUAs swear by. Tapered fiber brush coats every lash from root to tip for maximum volume and length without clumping or flaking.",
      ingredients: "Aqua, Beeswax, Carnauba Wax, Iron Oxides, Panthenol, Provitamin B5",
      howToUse: "Wiggle wand at the base of lashes and sweep upward. Layer for more drama.",
      benefits: ["Volume", "Length", "No flaking"],
      skinTypes: ["All"],
      concerns: [],
      basePrice: "24.00",
      sku: "VR-HDM", stockQuantity: 523,
      primaryImage: "https://images.unsplash.com/photo-1631214504018-2f1e7f6ec5e7?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1522335789203-aaa2f6e3ec53?w=800"],
      newArrival: true, rating: "4.72", reviewCount: 2103, salesCount: 7521,
    },

    // FRAGRANCE
    {
      vendorSlug: "maison-aurelien", categorySlug: "fragrance",
      name: "Bois de Lune Eau de Parfum", slug: "bois-de-lune-edp",
      shortDescription: "Sophisticated woody-amber unisex fragrance",
      description: "An intoxicating composition of moonlit cedar, smoky oud, and creamy sandalwood with whispers of bergamot and pink pepper. Bottled by hand in our Grasse atelier.",
      ingredients: "Alcohol Denat, Parfum, Aqua, Limonene, Linalool",
      howToUse: "Spray on pulse points: wrists, neck, behind ears.",
      benefits: ["Long-lasting", "Unisex", "Niche"],
      skinTypes: ["All"],
      concerns: [],
      basePrice: "185.00",
      sku: "MA-BDL-50", stockQuantity: 78,
      primaryImage: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800"],
      featured: true, rating: "4.95", reviewCount: 412, salesCount: 1102,
      variants: [
        { variantType: "size", name: "30ml", priceAdjustment: "-50.00", stockQuantity: 32 },
        { variantType: "size", name: "50ml", stockQuantity: 28 },
        { variantType: "size", name: "100ml", priceAdjustment: "85.00", stockQuantity: 18 },
      ],
    },
    {
      vendorSlug: "maison-aurelien", categorySlug: "fragrance",
      name: "Jardin Secret Eau de Toilette", slug: "jardin-secret-edt",
      shortDescription: "Fresh floral with jasmine, neroli & green tea",
      description: "Step into a hidden garden in bloom. Crisp neroli and dewy jasmine wrapped in a soft cocoon of white musk and green tea.",
      ingredients: "Alcohol Denat, Parfum, Aqua, Citral, Geraniol",
      howToUse: "Spray generously on skin and clothing for daytime wear.",
      benefits: ["Fresh", "Daytime wear", "Light"],
      skinTypes: ["All"],
      concerns: [],
      basePrice: "120.00", discountPercentage: 15,
      sku: "MA-JS-50", stockQuantity: 102,
      primaryImage: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1541643600914-78b084683601?w=800"],
      bestSeller: true, flashDeal: true, rating: "4.78", reviewCount: 689, salesCount: 2341,
    },

    // HAIRCARE
    {
      vendorSlug: "solin-hair", categorySlug: "haircare",
      name: "Bond Repair Hair Mask", slug: "bond-repair-hair-mask",
      shortDescription: "Intensive 5-minute repair treatment for damaged hair",
      description: "Our cult-favorite mask uses patented bond-rebuilding technology to repair damage from heat, color, and chemical processing. Hair feels stronger and looks shinier after one use.",
      ingredients: "Aqua, Cetearyl Alcohol, Behentrimonium Chloride, Hydrolyzed Keratin, Argan Oil, Panthenol",
      howToUse: "After shampoo, apply to mid-lengths and ends. Leave on 5-10 minutes. Rinse thoroughly.",
      benefits: ["Repairs damage", "Adds shine", "Strengthens"],
      skinTypes: ["All"],
      concerns: ["Damaged Hair", "Dryness"],
      basePrice: "48.00",
      sku: "SH-BRM-200", stockQuantity: 167,
      primaryImage: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800"],
      featured: true, bestSeller: true, rating: "4.83", reviewCount: 2104, salesCount: 6789,
    },
    {
      vendorSlug: "solin-hair", categorySlug: "haircare",
      name: "Coconut Hydra-Wash Shampoo", slug: "coconut-hydra-wash-shampoo",
      shortDescription: "Sulfate-free moisturizing shampoo for all hair types",
      description: "A creamy, gentle shampoo that cleanses without stripping. Coconut oil and aloe restore moisture while jojoba protein adds bounce.",
      ingredients: "Aqua, Sodium Cocoyl Isethionate, Coconut Oil, Aloe Vera, Hydrolyzed Jojoba Protein",
      howToUse: "Massage into wet hair, lather, rinse. Follow with conditioner.",
      benefits: ["Sulfate-free", "Moisturizing", "Gentle"],
      skinTypes: ["All"],
      concerns: ["Dryness"],
      basePrice: "26.00",
      sku: "SH-CHW-300", stockQuantity: 234,
      primaryImage: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=800"],
      newArrival: true, rating: "4.65", reviewCount: 567, salesCount: 1890,
    },

    // BODY CARE
    {
      vendorSlug: "pure-botanica", categorySlug: "body-care",
      name: "Coffee & Coconut Body Scrub", slug: "coffee-coconut-body-scrub",
      shortDescription: "Caffeinated scrub for smooth, glowing skin",
      description: "Polished by Costa Rican coffee grounds and softened by virgin coconut oil. Wakes up your skin and your mind.",
      ingredients: "Sucrose, Coffea Arabica Seed Powder, Cocos Nucifera Oil, Vitamin E",
      howToUse: "Massage onto wet skin in the shower 2-3 times per week. Rinse.",
      benefits: ["Exfoliates", "Smooths", "Hydrates"],
      skinTypes: ["All"],
      concerns: [],
      basePrice: "34.00",
      sku: "PB-CCS-200", stockQuantity: 145,
      primaryImage: "https://images.unsplash.com/photo-1570554886111-e80fcca6a029?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800"],
      bestSeller: true, rating: "4.71", reviewCount: 891, salesCount: 2103,
    },
    {
      vendorSlug: "lumiere-beauty", categorySlug: "body-care",
      name: "Crème Corps Luxe Body Lotion", slug: "creme-corps-luxe",
      shortDescription: "Silky body cream with shea butter and rose absolute",
      description: "Rich yet fast-absorbing body cream that leaves skin velvety soft and lightly perfumed. Made with 25% organic shea butter.",
      ingredients: "Aqua, Butyrospermum Parkii (Shea) Butter, Glycerin, Rosa Damascena Flower Oil, Tocopherol",
      howToUse: "Massage into clean, dry skin morning and night. Focus on dry areas.",
      benefits: ["Rich hydration", "Lightly scented", "Long-lasting"],
      skinTypes: ["All", "Dry"],
      concerns: ["Dryness"],
      basePrice: "52.00",
      sku: "LB-CCL-200", stockQuantity: 98,
      primaryImage: "https://images.unsplash.com/photo-1556228852-80b6e5eeff06?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800"],
      rating: "4.74", reviewCount: 412, salesCount: 1234,
    },

    // TOOLS
    {
      vendorSlug: "velvet-rose", categorySlug: "tools-brushes",
      name: "Pro Artist Brush Set (12 pieces)", slug: "pro-artist-brush-set",
      shortDescription: "Complete vegan brush set with luxe travel pouch",
      description: "The brush kit our pro artists use backstage. Twelve essential face and eye brushes with synthetic bristles that perform like natural hair.",
      ingredients: "Synthetic taklon bristles, aluminum ferrule, sustainably sourced wood handles",
      howToUse: "Wash with gentle brush cleanser weekly. Reshape and air-dry flat.",
      benefits: ["Vegan", "Pro-quality", "Complete kit"],
      skinTypes: ["All"],
      concerns: [],
      basePrice: "120.00", discountPercentage: 25,
      sku: "VR-PAB-12", stockQuantity: 64,
      primaryImage: "https://images.unsplash.com/photo-1583241800698-9c2e3df9d04c?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1631214524020-3c8167274cf6?w=800"],
      featured: true, flashDeal: true, rating: "4.88", reviewCount: 678, salesCount: 1543,
    },
    {
      vendorSlug: "glow-lab", categorySlug: "tools-brushes",
      name: "LED Beauty Wand", slug: "led-beauty-wand",
      shortDescription: "At-home red light therapy device for firmer skin",
      description: "Clinical-grade red light + microcurrent technology in a sleek handheld device. Use 5 minutes a day to firm, brighten, and reduce fine lines.",
      ingredients: "Medical-grade silicone, FDA-cleared LED panel, rechargeable lithium battery",
      howToUse: "Apply gel or serum. Glide over face for 5 minutes daily.",
      benefits: ["Firms", "Reduces fine lines", "Brightens"],
      skinTypes: ["All"],
      concerns: ["Anti-aging"],
      basePrice: "199.00",
      sku: "GL-LBW", stockQuantity: 42,
      primaryImage: "https://images.unsplash.com/photo-1570554886111-e80fcca6a029?w=800",
      galleryImages: ["https://images.unsplash.com/photo-1612817288484-6f916006741a?w=800"],
      newArrival: true, featured: true, rating: "4.66", reviewCount: 234, salesCount: 678,
    },
  ];

  for (const seed of productSeeds) {
    const { variants, vendorSlug, categorySlug, ...prod } = seed;
    const [created] = await db.insert(products).values({
      ...prod,
      vendorId: venBy[vendorSlug].id,
      categoryId: catBy[categorySlug].id,
      benefits: prod.benefits,
      skinTypes: prod.skinTypes,
      concerns: prod.concerns,
      galleryImages: prod.galleryImages,
    }).returning();

    if (variants?.length) {
      await db.insert(productVariants).values(
        variants.map(v => ({ ...v, productId: created.id, priceAdjustment: v.priceAdjustment ?? "0" })),
      );
    }
  }

  // Update vendor product counts
  for (const v of vens) {
    const count = productSeeds.filter(p => p.vendorSlug === v.slug).length;
    await db.execute(sql`UPDATE vendors SET product_count = ${count} WHERE id = ${v.id}`);
  }

  // ---------- Sample Reviews ----------
  const sampleProducts = await db.select().from(products);
  const reviewSamples = [
    { rating: 5, title: "Absolutely obsessed!", comment: "This has changed my skincare game. I use it every morning and my skin has never looked brighter. Will repurchase forever!" },
    { rating: 5, title: "Worth every penny", comment: "I was hesitant given the price but wow, this delivers. Noticed a difference in just two weeks." },
    { rating: 4, title: "Really good", comment: "Pleasant scent, absorbs quickly, great results. Only docking a star because the bottle is hard to dispense from." },
    { rating: 5, title: "My new holy grail", comment: "Tried everything and nothing worked until this. Skin is glowing and feels so soft." },
    { rating: 4, title: "Solid product", comment: "Does what it claims. Not life-changing but reliable and gentle on my sensitive skin." },
  ];

  for (const p of sampleProducts.slice(0, 8)) {
    for (const sample of reviewSamples.slice(0, 3)) {
      await db.insert(reviews).values({
        productId: p.id,
        userId: demoUser.id,
        ...sample,
        verifiedPurchase: true,
        helpfulCount: Math.floor(Math.random() * 50),
      });
    }
  }

  // ---------- Coupons ----------
  await db.insert(coupons).values([
    {
      code: "WELCOME10",
      description: "10% off your first order",
      discountType: "percentage",
      discountValue: "10",
      minPurchase: "30",
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
    {
      code: "GLOW25",
      description: "$25 off orders over $150",
      discountType: "fixed",
      discountValue: "25",
      minPurchase: "150",
      validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    },
    {
      code: "FREESHIP",
      description: "Free shipping on any order",
      discountType: "fixed",
      discountValue: "8",
      minPurchase: "0",
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  ]);

  console.log("✅ Seed complete!");
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
