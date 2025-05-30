const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding başlatılıyor...");

  try {
    // Admin kullanıcısı oluştur
    const hashedPassword = await bcrypt.hash("admin123", 10);

    const admin = await prisma.user.upsert({
      where: { email: "admin@nextticaret.com" },
      update: {},
      create: {
        email: "admin@nextticaret.com",
        password: hashedPassword,
        name: "Admin User",
        role: "ADMIN",
        emailVerified: true,
        isActive: true,
      },
    });

    console.log("✅ Admin kullanıcısı oluşturuldu:", admin.email);

    // Test adresi oluştur
    const testAddress = await prisma.address.create({
      data: {
        userId: admin.id,
        title: "Ev Adresi",
        fullName: "Admin User",
        phone: "0555 123 45 67",
        address: "Test Mahallesi, Test Sokak No:1 Daire:1",
        city: "İstanbul",
        district: "Kadıköy",
        zipCode: "34710",
        isDefault: true,
      },
    });

    console.log("✅ Test adresi oluşturuldu:", testAddress.title);

    // Kategoriler oluştur
    const categories = [
      {
        name: "Elektronik",
        slug: "elektronik",
        description: "Telefon, bilgisayar ve elektronik ürünler",
        image:
          "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500",
      },
      {
        name: "Giyim",
        slug: "giyim",
        description: "Kadın, erkek ve çocuk giyim ürünleri",
        image:
          "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500",
      },
      {
        name: "Ev & Yaşam",
        slug: "ev-yasam",
        description: "Ev dekorasyon ve yaşam ürünleri",
        image:
          "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500",
      },
    ];

    const createdCategories = [];
    for (const cat of categories) {
      const category = await prisma.category.upsert({
        where: { slug: cat.slug },
        update: {},
        create: cat,
      });
      createdCategories.push(category);
      console.log("✅ Kategori oluşturuldu:", category.name);
    }

    // Ürünler oluştur
    const products = [
      {
        title: "iPhone 15 Pro",
        slug: "iphone-15-pro",
        description:
          "Apple'ın en gelişmiş iPhone modeli. 6.1 inç Super Retina XDR ekran.",
        price: 54999.99,
        comparePrice: 59999.99,
        stock: 50,
        sku: "IPH15PRO128",
        categoryId: createdCategories.find((c) => c.slug === "elektronik").id,
        images: [
          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop",
          "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=400&h=400&fit=crop",
        ],
        tags: ["NEW", "FEATURED"],
        isActive: true,
        isFeatured: true,
        viewCount: 1250,
        salesCount: 45,
      },
      {
        title: "MacBook Air M3",
        slug: "macbook-air-m3",
        description:
          "Apple M3 çipli MacBook Air. 13.6 inç Liquid Retina ekran.",
        price: 34999.99,
        comparePrice: 39999.99,
        stock: 25,
        sku: "MBA13M3256",
        categoryId: createdCategories.find((c) => c.slug === "elektronik").id,
        images: [
          "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop",
        ],
        tags: ["BESTSELLER", "SALE"],
        isActive: true,
        isFeatured: true,
        viewCount: 890,
        salesCount: 32,
      },
      {
        title: "AirPods Pro 2",
        slug: "airpods-pro-2",
        description: "Apple AirPods Pro 2. nesil. Aktif gürültü engelleme.",
        price: 3299.99,
        stock: 100,
        sku: "APP2GEN2",
        categoryId: createdCategories.find((c) => c.slug === "elektronik").id,
        images: [
          "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=400&h=400&fit=crop",
        ],
        tags: ["NEW"],
        isActive: true,
        isFeatured: false,
        viewCount: 650,
        salesCount: 87,
      },
    ];

    for (const prod of products) {
      const product = await prisma.product.upsert({
        where: { slug: prod.slug },
        update: {},
        create: prod,
      });
      console.log("✅ Ürün oluşturuldu:", product.title);
    }

    // Test kuponları oluştur
    const coupons = [
      {
        code: "WELCOME10",
        description: "Hoş geldin indirimi! %10 indirim",
        discountType: "PERCENTAGE",
        discountValue: 10,
        minAmount: 100,
        maxDiscount: 50,
        usageLimit: 100,
        isActive: true,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 gün
      },
      {
        code: "SAVE50",
        description: "50 TL sabit indirim",
        discountType: "FIXED",
        discountValue: 50,
        minAmount: 200,
        usageLimit: 50,
        isActive: true,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 gün
      },
      {
        code: "BIGDEAL",
        description: "Büyük fırsat! %20 indirim",
        discountType: "PERCENTAGE",
        discountValue: 20,
        minAmount: 500,
        maxDiscount: 200,
        usageLimit: 20,
        isActive: true,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 gün
      },
    ];

    for (const coupon of coupons) {
      const createdCoupon = await prisma.coupon.upsert({
        where: { code: coupon.code },
        update: {},
        create: coupon,
      });
      console.log("✅ Kupon oluşturuldu:", createdCoupon.code);
    }

    console.log("\n🎉 Seeding tamamlandı!");
    console.log("\n📧 Admin Giriş Bilgileri:");
    console.log("Email: admin@nextticaret.com");
    console.log("Şifre: admin123");
    console.log("\n🎟️ Test Kuponları:");
    console.log("- WELCOME10: %10 indirim (minimum 100₺)");
    console.log("- SAVE50: 50₺ sabit indirim (minimum 200₺)");
    console.log("- BIGDEAL: %20 indirim (minimum 500₺)");
    console.log("\n🔗 Admin Panel: http://localhost:3000/admin");
  } catch (error) {
    console.error("❌ Seeding hatası:", error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
