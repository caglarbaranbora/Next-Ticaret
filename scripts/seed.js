const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding başlatılıyor...");

  try {
    // Admin kullanıcısı oluştur
    const hashedPassword = await bcrypt.hash("admin123", 12);

    const adminUser = await prisma.user.upsert({
      where: { email: "admin@nextticaret.com" },
      update: {},
      create: {
        email: "admin@nextticaret.com",
        name: "Admin User",
        password: hashedPassword,
        role: "ADMIN",
        emailVerified: true,
        isActive: true,
      },
    });

    console.log("✅ Admin kullanıcısı oluşturuldu:", adminUser.email);

    // Test kategorileri oluştur
    const categories = [
      {
        name: "Elektronik",
        slug: "elektronik",
        description: "Bilgisayar, telefon ve teknoloji ürünleri",
        isActive: true,
      },
      {
        name: "Giyim",
        slug: "giyim",
        description: "Erkek, kadın ve çocuk giyim ürünleri",
        isActive: true,
      },
      {
        name: "Ev & Yaşam",
        slug: "ev-yasam",
        description: "Ev dekorasyonu ve yaşam ürünleri",
        isActive: true,
      },
    ];

    for (const categoryData of categories) {
      const category = await prisma.category.upsert({
        where: { slug: categoryData.slug },
        update: {},
        create: categoryData,
      });
      console.log("✅ Kategori oluşturuldu:", category.name);
    }

    // Test ürünleri oluştur
    const elektronikCategory = await prisma.category.findUnique({
      where: { slug: "elektronik" },
    });

    if (elektronikCategory) {
      const products = [
        {
          title: "iPhone 15 Pro",
          slug: "iphone-15-pro",
          description: "Apple iPhone 15 Pro 256GB",
          price: 89999.99,
          comparePrice: 99999.99,
          stock: 50,
          sku: "IPH15PRO256",
          images: ["https://via.placeholder.com/400x400?text=iPhone+15+Pro"],
          tags: ["NEW", "FEATURED"],
          isActive: true,
          isFeatured: true,
          categoryId: elektronikCategory.id,
        },
        {
          title: "MacBook Air M3",
          slug: "macbook-air-m3",
          description: "Apple MacBook Air M3 13-inch 512GB",
          price: 79999.99,
          comparePrice: 84999.99,
          stock: 25,
          sku: "MBA13M3512",
          images: ["https://via.placeholder.com/400x400?text=MacBook+Air"],
          tags: ["NEW", "BESTSELLER"],
          isActive: true,
          isFeatured: true,
          categoryId: elektronikCategory.id,
        },
        {
          title: "AirPods Pro 2",
          slug: "airpods-pro-2",
          description: "Apple AirPods Pro 2. Nesil",
          price: 8999.99,
          stock: 100,
          sku: "APPRO2",
          images: ["https://via.placeholder.com/400x400?text=AirPods+Pro"],
          tags: ["BESTSELLER"],
          isActive: true,
          categoryId: elektronikCategory.id,
        },
      ];

      for (const productData of products) {
        const product = await prisma.product.upsert({
          where: { slug: productData.slug },
          update: {},
          create: productData,
        });
        console.log("✅ Ürün oluşturuldu:", product.title);
      }
    }

    console.log("🎉 Seeding tamamlandı!");
    console.log("\n📧 Admin Giriş Bilgileri:");
    console.log("Email: admin@nextticaret.com");
    console.log("Şifre: admin123");
    console.log("\n🔗 Admin Panel: http://localhost:3000/admin");
  } catch (error) {
    console.error("❌ Seeding hatası:", error);
    throw error;
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
