const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 secrète Seeding başlatılıyor...");

  try {
    // Admin kullanıcısı oluştur
    const hashedPassword = await bcrypt.hash("admin123", 10);

    const admin = await prisma.user.upsert({
      where: { email: "admin@secrete.com" },
      update: {},
      create: {
        email: "admin@secrete.com",
        password: hashedPassword,
        title: "Mr.",
        firstName: "secrète",
        lastName: "Admin",
        dateOfBirth: new Date("1990-01-01"),
        agreeToTerms: true,
        agreeToMarketing: false,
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
        fullName: "secrète Admin",
        phone: "0555 123 45 67",
        address: "Test Mahallesi, Test Sokak No:1 Daire:1",
        city: "İstanbul",
        district: "Kadıköy",
        zipCode: "34710",
        isDefault: true,
      },
    });

    console.log("✅ Test adresi oluşturuldu:", testAddress.title);

    // Ana kategoriler oluştur
    const mainCategories = [
      {
        name: "Erkek Giyim",
        slug: "erkek-giyim",
        description: "Erkekler için giyim ürünleri",
        image:
          "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=500",
        sortOrder: 1,
      },
      {
        name: "Kadın Giyim",
        slug: "kadin-giyim",
        description: "Kadınlar için giyim ürünleri",
        image:
          "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500",
        sortOrder: 2,
      },
    ];

    const createdMainCategories = [];
    for (const cat of mainCategories) {
      const category = await prisma.category.upsert({
        where: { slug: cat.slug },
        update: {},
        create: cat,
      });
      createdMainCategories.push(category);
      console.log("✅ Ana kategori oluşturuldu:", category.name);
    }

    // Alt kategoriler oluştur
    const subCategories = [
      // Erkek Giyim Alt Kategorileri
      {
        name: "Erkek Üst Giyim",
        slug: "erkek-ust-giyim",
        description: "Erkek üst giyim ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "erkek-giyim")
          .id,
        sortOrder: 1,
      },
      {
        name: "Erkek Alt Giyim",
        slug: "erkek-alt-giyim",
        description: "Erkek alt giyim ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "erkek-giyim")
          .id,
        sortOrder: 2,
      },
      {
        name: "Erkek Takım Giyim",
        slug: "erkek-takim-giyim",
        description: "Erkek takım giyim ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "erkek-giyim")
          .id,
        sortOrder: 3,
      },
      {
        name: "Erkek Spor Giyim",
        slug: "erkek-spor-giyim",
        description: "Erkek spor giyim ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "erkek-giyim")
          .id,
        sortOrder: 4,
      },
      {
        name: "Erkek Aksesuar",
        slug: "erkek-aksesuar",
        description: "Erkek aksesuar ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "erkek-giyim")
          .id,
        sortOrder: 5,
      },
      {
        name: "Erkek Ayakkabı",
        slug: "erkek-ayakkabi",
        description: "Erkek ayakkabı ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "erkek-giyim")
          .id,
        sortOrder: 6,
      },
      // Kadın Giyim Alt Kategorileri
      {
        name: "Kadın Üst Giyim",
        slug: "kadin-ust-giyim",
        description: "Kadın üst giyim ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "kadin-giyim")
          .id,
        sortOrder: 1,
      },
      {
        name: "Kadın Alt Giyim",
        slug: "kadin-alt-giyim",
        description: "Kadın alt giyim ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "kadin-giyim")
          .id,
        sortOrder: 2,
      },
      {
        name: "Kadın Elbise & Tulum",
        slug: "kadin-elbise-tulum",
        description: "Kadın elbise ve tulum ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "kadin-giyim")
          .id,
        sortOrder: 3,
      },
      {
        name: "Kadın Spor Giyim",
        slug: "kadin-spor-giyim",
        description: "Kadın spor giyim ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "kadin-giyim")
          .id,
        sortOrder: 4,
      },
      {
        name: "Kadın Aksesuar",
        slug: "kadin-aksesuar",
        description: "Kadın aksesuar ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "kadin-giyim")
          .id,
        sortOrder: 5,
      },
      {
        name: "Kadın Ayakkabı",
        slug: "kadin-ayakkabi",
        description: "Kadın ayakkabı ürünleri",
        parentId: createdMainCategories.find((c) => c.slug === "kadin-giyim")
          .id,
        sortOrder: 6,
      },
    ];

    const createdSubCategories = [];
    for (const cat of subCategories) {
      const category = await prisma.category.upsert({
        where: { slug: cat.slug },
        update: {},
        create: cat,
      });
      createdSubCategories.push(category);
      console.log("✅ Alt kategori oluşturuldu:", category.name);
    }

    // Detay kategoriler oluştur
    const detailCategories = [
      // Erkek Üst Giyim Detayları
      {
        name: "Erkek Tişört",
        slug: "erkek-tisort",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ust-giyim")
          .id,
        sortOrder: 1,
      },
      {
        name: "Erkek Gömlek",
        slug: "erkek-gomlek",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ust-giyim")
          .id,
        sortOrder: 2,
      },
      {
        name: "Erkek Sweatshirt",
        slug: "erkek-sweatshirt",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ust-giyim")
          .id,
        sortOrder: 3,
      },
      {
        name: "Erkek Ceket",
        slug: "erkek-ceket",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ust-giyim")
          .id,
        sortOrder: 4,
      },
      {
        name: "Erkek Mont",
        slug: "erkek-mont",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ust-giyim")
          .id,
        sortOrder: 5,
      },
      {
        name: "Erkek Kaban",
        slug: "erkek-kaban",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ust-giyim")
          .id,
        sortOrder: 6,
      },
      {
        name: "Erkek Yelek",
        slug: "erkek-yelek",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ust-giyim")
          .id,
        sortOrder: 7,
      },
      {
        name: "Erkek Kazak",
        slug: "erkek-kazak",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ust-giyim")
          .id,
        sortOrder: 8,
      },
      {
        name: "Erkek Hırka",
        slug: "erkek-hirka",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ust-giyim")
          .id,
        sortOrder: 9,
      },

      // Erkek Alt Giyim Detayları
      {
        name: "Erkek Pantolon",
        slug: "erkek-pantolon",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-alt-giyim")
          .id,
        sortOrder: 1,
      },
      {
        name: "Erkek Kot Pantolon",
        slug: "erkek-kot-pantolon",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-alt-giyim")
          .id,
        sortOrder: 2,
      },
      {
        name: "Erkek Şort",
        slug: "erkek-sort",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-alt-giyim")
          .id,
        sortOrder: 3,
      },
      {
        name: "Erkek Eşofman Altı",
        slug: "erkek-esofman-alti",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-alt-giyim")
          .id,
        sortOrder: 4,
      },

      // Erkek Takım Giyim Detayları
      {
        name: "Erkek Takım Elbise",
        slug: "erkek-takim-elbise",
        parentId: createdSubCategories.find(
          (c) => c.slug === "erkek-takim-giyim"
        ).id,
        sortOrder: 1,
      },
      {
        name: "Erkek Smokin",
        slug: "erkek-smokin",
        parentId: createdSubCategories.find(
          (c) => c.slug === "erkek-takim-giyim"
        ).id,
        sortOrder: 2,
      },
      {
        name: "Erkek Takım Yelek",
        slug: "erkek-takim-yelek",
        parentId: createdSubCategories.find(
          (c) => c.slug === "erkek-takim-giyim"
        ).id,
        sortOrder: 3,
      },

      // Erkek Spor Giyim Detayları
      {
        name: "Erkek Eşofman Takımı",
        slug: "erkek-esofman-takimi",
        parentId: createdSubCategories.find(
          (c) => c.slug === "erkek-spor-giyim"
        ).id,
        sortOrder: 1,
      },
      {
        name: "Erkek Antrenman Tişörtü",
        slug: "erkek-antrenman-tisorti",
        parentId: createdSubCategories.find(
          (c) => c.slug === "erkek-spor-giyim"
        ).id,
        sortOrder: 2,
      },
      {
        name: "Erkek Spor Şort",
        slug: "erkek-spor-sort",
        parentId: createdSubCategories.find(
          (c) => c.slug === "erkek-spor-giyim"
        ).id,
        sortOrder: 3,
      },
      {
        name: "Erkek Spor Tayt",
        slug: "erkek-spor-tayt",
        parentId: createdSubCategories.find(
          (c) => c.slug === "erkek-spor-giyim"
        ).id,
        sortOrder: 4,
      },

      // Erkek Aksesuar Detayları
      {
        name: "Erkek Kravat",
        slug: "erkek-kravat",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-aksesuar")
          .id,
        sortOrder: 1,
      },
      {
        name: "Erkek Papyon",
        slug: "erkek-papyon",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-aksesuar")
          .id,
        sortOrder: 2,
      },
      {
        name: "Erkek Kemer",
        slug: "erkek-kemer",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-aksesuar")
          .id,
        sortOrder: 3,
      },
      {
        name: "Erkek Şapka",
        slug: "erkek-sapka",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-aksesuar")
          .id,
        sortOrder: 4,
      },
      {
        name: "Erkek Eldiven",
        slug: "erkek-eldiven",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-aksesuar")
          .id,
        sortOrder: 5,
      },
      {
        name: "Erkek Atkı",
        slug: "erkek-atki",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-aksesuar")
          .id,
        sortOrder: 6,
      },

      // Erkek Ayakkabı Detayları
      {
        name: "Erkek Günlük Ayakkabı",
        slug: "erkek-gunluk-ayakkabi",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ayakkabi")
          .id,
        sortOrder: 1,
      },
      {
        name: "Erkek Spor Ayakkabı",
        slug: "erkek-spor-ayakkabi",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ayakkabi")
          .id,
        sortOrder: 2,
      },
      {
        name: "Erkek Klasik Ayakkabı",
        slug: "erkek-klasik-ayakkabi",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ayakkabi")
          .id,
        sortOrder: 3,
      },
      {
        name: "Erkek Bot",
        slug: "erkek-bot",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ayakkabi")
          .id,
        sortOrder: 4,
      },
      {
        name: "Erkek Terlik",
        slug: "erkek-terlik",
        parentId: createdSubCategories.find((c) => c.slug === "erkek-ayakkabi")
          .id,
        sortOrder: 5,
      },

      // Kadın Üst Giyim Detayları
      {
        name: "Kadın Tişört",
        slug: "kadin-tisort",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ust-giyim")
          .id,
        sortOrder: 1,
      },
      {
        name: "Kadın Bluz",
        slug: "kadin-bluz",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ust-giyim")
          .id,
        sortOrder: 2,
      },
      {
        name: "Kadın Gömlek",
        slug: "kadin-gomlek",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ust-giyim")
          .id,
        sortOrder: 3,
      },
      {
        name: "Kadın Sweatshirt",
        slug: "kadin-sweatshirt",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ust-giyim")
          .id,
        sortOrder: 4,
      },
      {
        name: "Kadın Kazak",
        slug: "kadin-kazak",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ust-giyim")
          .id,
        sortOrder: 5,
      },
      {
        name: "Kadın Hırka",
        slug: "kadin-hirka",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ust-giyim")
          .id,
        sortOrder: 6,
      },
      {
        name: "Kadın Ceket",
        slug: "kadin-ceket",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ust-giyim")
          .id,
        sortOrder: 7,
      },
      {
        name: "Kadın Mont",
        slug: "kadin-mont",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ust-giyim")
          .id,
        sortOrder: 8,
      },
      {
        name: "Kadın Kaban",
        slug: "kadin-kaban",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ust-giyim")
          .id,
        sortOrder: 9,
      },

      // Kadın Alt Giyim Detayları
      {
        name: "Kadın Pantolon",
        slug: "kadin-pantolon",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-alt-giyim")
          .id,
        sortOrder: 1,
      },
      {
        name: "Kadın Tayt",
        slug: "kadin-tayt",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-alt-giyim")
          .id,
        sortOrder: 2,
      },
      {
        name: "Kadın Etek",
        slug: "kadin-etek",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-alt-giyim")
          .id,
        sortOrder: 3,
      },
      {
        name: "Kadın Kot Pantolon",
        slug: "kadin-kot-pantolon",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-alt-giyim")
          .id,
        sortOrder: 4,
      },
      {
        name: "Kadın Şort",
        slug: "kadin-sort",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-alt-giyim")
          .id,
        sortOrder: 5,
      },

      // Kadın Elbise & Tulum Detayları
      {
        name: "Kadın Elbise",
        slug: "kadin-elbise",
        parentId: createdSubCategories.find(
          (c) => c.slug === "kadin-elbise-tulum"
        ).id,
        sortOrder: 1,
      },
      {
        name: "Kadın Abiye Elbise",
        slug: "kadin-abiye-elbise",
        parentId: createdSubCategories.find(
          (c) => c.slug === "kadin-elbise-tulum"
        ).id,
        sortOrder: 2,
      },
      {
        name: "Kadın Tulum",
        slug: "kadin-tulum",
        parentId: createdSubCategories.find(
          (c) => c.slug === "kadin-elbise-tulum"
        ).id,
        sortOrder: 3,
      },
      {
        name: "Kadın Gecelik",
        slug: "kadin-gecelik",
        parentId: createdSubCategories.find(
          (c) => c.slug === "kadin-elbise-tulum"
        ).id,
        sortOrder: 4,
      },

      // Kadın Spor Giyim Detayları
      {
        name: "Kadın Eşofman Takımı",
        slug: "kadin-esofman-takimi",
        parentId: createdSubCategories.find(
          (c) => c.slug === "kadin-spor-giyim"
        ).id,
        sortOrder: 1,
      },
      {
        name: "Kadın Spor Sütyeni",
        slug: "kadin-spor-sutyeni",
        parentId: createdSubCategories.find(
          (c) => c.slug === "kadin-spor-giyim"
        ).id,
        sortOrder: 2,
      },
      {
        name: "Kadın Spor Tişört",
        slug: "kadin-spor-tisort",
        parentId: createdSubCategories.find(
          (c) => c.slug === "kadin-spor-giyim"
        ).id,
        sortOrder: 3,
      },
      {
        name: "Kadın Spor Tayt",
        slug: "kadin-spor-tayt",
        parentId: createdSubCategories.find(
          (c) => c.slug === "kadin-spor-giyim"
        ).id,
        sortOrder: 4,
      },
      {
        name: "Kadın Spor Şort",
        slug: "kadin-spor-sort",
        parentId: createdSubCategories.find(
          (c) => c.slug === "kadin-spor-giyim"
        ).id,
        sortOrder: 5,
      },

      // Kadın Aksesuar Detayları
      {
        name: "Kadın Şapka",
        slug: "kadin-sapka",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-aksesuar")
          .id,
        sortOrder: 1,
      },
      {
        name: "Kadın Atkı",
        slug: "kadin-atki",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-aksesuar")
          .id,
        sortOrder: 2,
      },
      {
        name: "Kadın Eldiven",
        slug: "kadin-eldiven",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-aksesuar")
          .id,
        sortOrder: 3,
      },
      {
        name: "Kadın Kemer",
        slug: "kadin-kemer",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-aksesuar")
          .id,
        sortOrder: 4,
      },
      {
        name: "Kadın Çanta",
        slug: "kadin-canta",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-aksesuar")
          .id,
        sortOrder: 5,
      },
      {
        name: "Kadın Takı",
        slug: "kadin-taki",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-aksesuar")
          .id,
        sortOrder: 6,
      },

      // Kadın Ayakkabı Detayları
      {
        name: "Kadın Topuklu Ayakkabı",
        slug: "kadin-topuklu-ayakkabi",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ayakkabi")
          .id,
        sortOrder: 1,
      },
      {
        name: "Kadın Spor Ayakkabı",
        slug: "kadin-spor-ayakkabi",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ayakkabi")
          .id,
        sortOrder: 2,
      },
      {
        name: "Kadın Günlük Ayakkabı",
        slug: "kadin-gunluk-ayakkabi",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ayakkabi")
          .id,
        sortOrder: 3,
      },
      {
        name: "Kadın Babet",
        slug: "kadin-babet",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ayakkabi")
          .id,
        sortOrder: 4,
      },
      {
        name: "Kadın Bot",
        slug: "kadin-bot",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ayakkabi")
          .id,
        sortOrder: 5,
      },
      {
        name: "Kadın Sandalet",
        slug: "kadin-sandalet",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ayakkabi")
          .id,
        sortOrder: 6,
      },
      {
        name: "Kadın Terlik",
        slug: "kadin-terlik",
        parentId: createdSubCategories.find((c) => c.slug === "kadin-ayakkabi")
          .id,
        sortOrder: 7,
      },
    ];

    const createdCategories = [];
    for (const cat of detailCategories) {
      const category = await prisma.category.upsert({
        where: { slug: cat.slug },
        update: {},
        create: cat,
      });
      createdCategories.push(category);
      console.log("✅ Detay kategori oluşturuldu:", category.name);
    }

    // JSON dosyasındaki ürünleri okuyup ekle
    console.log("JSON dosyasından ürünler okunuyor...");
    const jsonData = JSON.parse(
      fs.readFileSync(
        path.join(__dirname, "../public/kiyafet_data.json"),
        "utf8"
      )
    );

    // Kategori eşleştirme fonksiyonu
    function getCategoryByPath(mainCat, subCat, detailCat) {
      const categoryMappings = {
        // Erkek kategorileri
        erkek_giyim: {
          ust_giyim: {
            tisort: "erkek-tisort",
            gomlek: "erkek-gomlek",
            sweatshirt: "erkek-sweatshirt",
            ceket: "erkek-ceket",
            mont: "erkek-mont",
            kaban: "erkek-kaban",
            yelek: "erkek-yelek",
            kazak: "erkek-kazak",
            hirka: "erkek-hirka",
          },
          alt_giyim: {
            pantolon: "erkek-pantolon",
            kot_pantolon: "erkek-kot-pantolon",
            sort: "erkek-sort",
            esofman_alti: "erkek-esofman-alti",
          },
          takim_giyim: {
            takim_elbise: "erkek-takim-elbise",
            smokin: "erkek-smokin",
            yelek_takim: "erkek-takim-yelek",
          },
          spor_giyim: {
            esofman_takimi: "erkek-esofman-takimi",
            antrenman_tisorti: "erkek-antrenman-tisorti",
            spor_sort: "erkek-spor-sort",
            spor_tayt: "erkek-spor-tayt",
          },
          aksesuar: {
            kravat: "erkek-kravat",
            papyon: "erkek-papyon",
            kemer: "erkek-kemer",
            sapka: "erkek-sapka",
            eldiven: "erkek-eldiven",
            atki: "erkek-atki",
          },
          ayakkabi: {
            gunluk_ayakkabi: "erkek-gunluk-ayakkabi",
            spor_ayakkabi: "erkek-spor-ayakkabi",
            klasik_ayakkabi: "erkek-klasik-ayakkabi",
            bot: "erkek-bot",
            terlik: "erkek-terlik",
          },
        },
        // Kadın kategorileri
        kadin_giyim: {
          ust_giyim: {
            tisort: "kadin-tisort",
            bluz: "kadin-bluz",
            gomlek: "kadin-gomlek",
            sweatshirt: "kadin-sweatshirt",
            kazak: "kadin-kazak",
            hirka: "kadin-hirka",
            ceket: "kadin-ceket",
            mont: "kadin-mont",
            kaban: "kadin-kaban",
          },
          alt_giyim: {
            pantolon: "kadin-pantolon",
            tayt: "kadin-tayt",
            etek: "kadin-etek",
            kot_pantolon: "kadin-kot-pantolon",
            sort: "kadin-sort",
          },
          elbise_tulum: {
            elbise: "kadin-elbise",
            abiye_elbise: "kadin-abiye-elbise",
            tulum: "kadin-tulum",
            gecelik: "kadin-gecelik",
          },
          spor_giyim: {
            esofman_takimi: "kadin-esofman-takimi",
            spor_sutyeni: "kadin-spor-sutyeni",
            spor_tisort: "kadin-spor-tisort",
            spor_tayt: "kadin-spor-tayt",
            sort_spor: "kadin-spor-sort",
          },
          aksesuar: {
            sapka: "kadin-sapka",
            atki: "kadin-atki",
            eldiven: "kadin-eldiven",
            kemer: "kadin-kemer",
            canta: "kadin-canta",
            taki: "kadin-taki",
          },
          ayakkabi: {
            topuklu_ayakkabi: "kadin-topuklu-ayakkabi",
            spor_ayakkabi: "kadin-spor-ayakkabi",
            gunluk_ayakkabi: "kadin-gunluk-ayakkabi",
            babet: "kadin-babet",
            bot: "kadin-bot",
            sandalet: "kadin-sandalet",
            terlik: "kadin-terlik",
          },
        },
      };

      return categoryMappings[mainCat]?.[subCat]?.[detailCat];
    }

    // Slug oluşturma fonksiyonu
    function createSlug(text) {
      return text
        .toLowerCase()
        .replace(/ş/g, "s")
        .replace(/ğ/g, "g")
        .replace(/ü/g, "u")
        .replace(/ö/g, "o")
        .replace(/ç/g, "c")
        .replace(/ı/g, "i")
        .replace(/[^a-z0-9\s]/g, "")
        .replace(/\s+/g, "-")
        .trim();
    }

    const productData = [];
    const productVariants = [];
    let skuCounter = 1000;

    // Erkek giyim ürünlerini işle
    for (const [subCatKey, subCatValue] of Object.entries(
      jsonData.erkek_giyim
    )) {
      for (const [detailCatKey, products] of Object.entries(subCatValue)) {
        for (const product of products) {
          const categorySlug = getCategoryByPath(
            "erkek_giyim",
            subCatKey,
            detailCatKey
          );
          const category = createdCategories.find(
            (c) => c.slug === categorySlug
          );

          if (category) {
            const slug = createSlug(product.ad);
            const sku = `PRD${skuCounter++}`;

            productData.push({
              title: product.ad,
              slug: slug,
              description: `${product.marka} markalı ${product.ad}. ${product.renk} renkte ve kaliteli malzemeden üretilmiştir.`,
              price: product.fiyat,
              stock: Math.floor(Math.random() * 50) + 10,
              sku: sku,
              categoryId: category.id,
              images: [
                `https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=600&h=600&fit=crop`,
              ],
              tags:
                Math.random() > 0.7
                  ? ["FEATURED"]
                  : Math.random() > 0.5
                  ? ["NEW"]
                  : ["BESTSELLER"],
              isActive: true,
              isFeatured: Math.random() > 0.8,
              viewCount: Math.floor(Math.random() * 500) + 50,
              salesCount: Math.floor(Math.random() * 30) + 1,
            });

            // Varyantları ekle
            if (product.beden) {
              product.beden.forEach((beden, index) => {
                productVariants.push({
                  productSlug: slug,
                  name: "Beden",
                  value: beden,
                  price: null,
                  stock: Math.floor(Math.random() * 20) + 5,
                  sku: `${sku}-${beden.replace(/[^A-Z0-9]/g, "")}`,
                });
              });
            }

            // Renk varyantı ekle
            productVariants.push({
              productSlug: slug,
              name: "Renk",
              value: product.renk,
              price: null,
              stock: Math.floor(Math.random() * 30) + 10,
              sku: `${sku}-CLR`,
            });
          }
        }
      }
    }

    // Kadın giyim ürünlerini işle
    for (const [subCatKey, subCatValue] of Object.entries(
      jsonData.kadin_giyim
    )) {
      for (const [detailCatKey, products] of Object.entries(subCatValue)) {
        for (const product of products) {
          const categorySlug = getCategoryByPath(
            "kadin_giyim",
            subCatKey,
            detailCatKey
          );
          const category = createdCategories.find(
            (c) => c.slug === categorySlug
          );

          if (category) {
            const slug = createSlug(product.ad);
            const sku = `PRD${skuCounter++}`;

            productData.push({
              title: product.ad,
              slug: slug,
              description: `${product.marka} markalı ${product.ad}. ${product.renk} renkte ve kaliteli malzemeden üretilmiştir.`,
              price: product.fiyat,
              stock: Math.floor(Math.random() * 50) + 10,
              sku: sku,
              categoryId: category.id,
              images: [
                `https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&h=600&fit=crop`,
              ],
              tags:
                Math.random() > 0.7
                  ? ["FEATURED"]
                  : Math.random() > 0.5
                  ? ["NEW"]
                  : ["BESTSELLER"],
              isActive: true,
              isFeatured: Math.random() > 0.8,
              viewCount: Math.floor(Math.random() * 500) + 50,
              salesCount: Math.floor(Math.random() * 30) + 1,
            });

            // Varyantları ekle
            if (product.beden) {
              product.beden.forEach((beden, index) => {
                productVariants.push({
                  productSlug: slug,
                  name: "Beden",
                  value: beden,
                  price: null,
                  stock: Math.floor(Math.random() * 20) + 5,
                  sku: `${sku}-${beden.replace(/[^A-Z0-9]/g, "")}`,
                });
              });
            }

            // Renk varyantı ekle
            productVariants.push({
              productSlug: slug,
              name: "Renk",
              value: product.renk,
              price: null,
              stock: Math.floor(Math.random() * 30) + 10,
              sku: `${sku}-CLR`,
            });
          }
        }
      }
    }

    console.log(`Toplam ${productData.length} ürün hazırlandı`);

    // Ürünleri veritabanına ekle
    console.log("Ürünler oluşturuluyor...");
    const createdProducts = [];
    for (const productInfo of productData) {
      if (productInfo.categoryId) {
        const product = await prisma.product.upsert({
          where: { slug: productInfo.slug },
          update: {},
          create: productInfo,
        });
        createdProducts.push(product);
        console.log("✅ Ürün oluşturuldu:", product.title);
      }
    }

    // Ürün varyantlarını ekle
    console.log("Ürün varyantları oluşturuluyor...");
    for (const variant of productVariants) {
      const product = createdProducts.find(
        (p) => p.slug === variant.productSlug
      );
      if (product) {
        try {
          await prisma.productVariant.upsert({
            where: {
              productId_name_value: {
                productId: product.id,
                name: variant.name,
                value: variant.value,
              },
            },
            update: {
              price: variant.price,
              stock: variant.stock,
              sku: variant.sku,
            },
            create: {
              productId: product.id,
              name: variant.name,
              value: variant.value,
              price: variant.price,
              stock: variant.stock,
              sku: variant.sku,
            },
          });
          console.log(
            `✅ Varyant oluşturuldu: ${product.title} - ${variant.name}: ${variant.value}`
          );
        } catch (error) {
          console.log(
            `⚠️ Varyant atlandı (zaten mevcut): ${product.title} - ${variant.name}: ${variant.value}`
          );
        }
      }
    }

    // Test kuponları oluştur
    const coupons = [
      {
        code: "SECRETE10",
        description: "secrète'ye hoş geldiniz! %10 indirim",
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
        code: "FASHION20",
        description: "Moda indirimi! %20 indirim",
        discountType: "PERCENTAGE",
        discountValue: 20,
        minAmount: 200,
        maxDiscount: 100,
        usageLimit: 50,
        isActive: true,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 gün
      },
      {
        code: "LUXURY25",
        description: "Lüks koleksiyon! %25 indirim",
        discountType: "PERCENTAGE",
        discountValue: 25,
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

    console.log("\n🎉 secrète Seeding tamamlandı!");
    console.log("\n📧 Admin Giriş Bilgileri:");
    console.log("Email: admin@secrete.com");
    console.log("Şifre: admin123");
    console.log("\n🔗 Admin Paneli: http://localhost:3000/admin");
    console.log("🔗 Ana Sayfa: http://localhost:3000");

    console.log("\n📊 Oluşturulan Veriler:");
    console.log(`- ${createdMainCategories.length} ana kategori`);
    console.log(`- ${createdSubCategories.length} alt kategori`);
    console.log(`- ${detailCategories.length} detay kategori`);
    console.log(`- ${createdProducts.length} ürün`);
    console.log(`- ${productVariants.length} ürün varyantı`);
    console.log(`- ${coupons.length} kupon`);
  } catch (error) {
    console.error("❌ Seeding hatası:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
