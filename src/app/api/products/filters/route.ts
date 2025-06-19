import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const gender = searchParams.get("gender"); // men, women, veya genel
    const selectedCategory = searchParams.get("selectedCategory"); // seçili kategori

    // Gender'a göre kategori filtresi
    let categoryFilter: any = {
      isActive: true,
    };

    // Gender-based kategori filtreleme - sadece ana kategoriler
    if (gender === "men") {
      categoryFilter.OR = [
        { slug: "erkek-kiyafet" },
        { slug: "erkek-ayakkabi" },
        { slug: "erkek-aksesuar" },
        { slug: "erkek-taki" },
      ];
    } else if (gender === "women") {
      categoryFilter.OR = [
        { slug: { contains: "kadin" } },
        { slug: { contains: "women" } },
        { name: { contains: "Kadın" } },
        { name: { contains: "Women" } },
      ];
    }

    // Kategorileri getir - sadece ana kategoriler, alt kategoriler olmadan
    const categories = await prisma.category.findMany({
      where: {
        ...categoryFilter,
        parentId: null, // Sadece ana kategoriler
      },
      include: {
        products: {
          where: { isActive: true },
          select: { id: true },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    // Sadece ürünü olan kategorileri al
    const categoriesWithProducts = categories.filter(
      (cat) => cat.products.length > 0
    );

    // Varyant filtreleme için kategori belirle
    let variantCategoryFilter = categoryFilter;

    // Eğer belirli bir kategori seçiliyse, sadece o kategorideki ürünlerin varyantlarını al
    if (selectedCategory) {
      const selectedCat = await prisma.category.findFirst({
        where: { slug: selectedCategory, isActive: true },
      });

      if (selectedCat) {
        variantCategoryFilter = {
          id: selectedCat.id,
          isActive: true,
        };
      }
    }

    // Bu kategorilerdeki ürünlerden varyantları al
    const productVariants = await prisma.productVariant.findMany({
      where: {
        isActive: true,
        product: {
          isActive: true,
          category: variantCategoryFilter,
        },
      },
      select: {
        name: true,
        value: true,
      },
      distinct: ["name", "value"],
    });

    // Varyantları grupla ve kategoriye göre filtrele
    const variants: { [key: string]: string[] } = {};

    productVariants.forEach((variant) => {
      const key = variant.name.toLowerCase();
      if (!variants[key]) {
        variants[key] = [];
      }
      if (!variants[key].includes(variant.value)) {
        variants[key].push(variant.value);
      }
    });

    // Kategoriye göre varyantları düzenle
    if (selectedCategory) {
      if (
        selectedCategory === "erkek-ayakkabi" ||
        selectedCategory === "kadin-ayakkabi"
      ) {
        // Ayakkabı kategorisi - sadece ayakkabı numaralarını göster
        const sizes = variants.beden || variants.numara || [];
        const shoeSizes = sizes
          .filter((size) => {
            const num = parseFloat(size);
            return !isNaN(num) && num >= 35 && num <= 50; // Ayakkabı numarası aralığı
          })
          .sort((a, b) => parseFloat(a) - parseFloat(b));

        variants.beden = shoeSizes;
        if (variants.numara) delete variants.numara;

        // Renkleri ayakkabı renklerine filtrele
        if (variants.renk) {
          const shoeColors = variants.renk.filter((color) =>
            [
              "siyah",
              "kahverengi",
              "beyaz",
              "lacivert",
              "gri",
              "kırmızı",
              "mavi",
              "yeşil",
            ].includes(color.toLowerCase())
          );
          variants.renk = shoeColors;
        }
      } else if (
        selectedCategory === "erkek-kiyafet" ||
        (selectedCategory.includes("kadin") &&
          !selectedCategory.includes("ayakkabi"))
      ) {
        // Kıyafet kategorisi - sadece kıyafet bedenlerini göster
        const sizes = variants.beden || [];
        const clothingSizes = sizes.filter((size) => {
          return (
            ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"].includes(
              size.toUpperCase()
            ) ||
            [
              "34",
              "36",
              "38",
              "40",
              "42",
              "44",
              "46",
              "48",
              "50",
              "52",
            ].includes(size)
          );
        });

        // Beden sıralaması
        const sizeOrder = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];
        const numberOrder = [
          "34",
          "36",
          "38",
          "40",
          "42",
          "44",
          "46",
          "48",
          "50",
          "52",
        ];

        clothingSizes.sort((a, b) => {
          const aIndex = sizeOrder.indexOf(a.toUpperCase());
          const bIndex = sizeOrder.indexOf(b.toUpperCase());

          if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;

          const aNumIndex = numberOrder.indexOf(a);
          const bNumIndex = numberOrder.indexOf(b);

          if (aNumIndex !== -1 && bNumIndex !== -1)
            return aNumIndex - bNumIndex;

          return a.localeCompare(b);
        });

        variants.beden = clothingSizes;
      } else if (
        selectedCategory === "erkek-aksesuar" ||
        selectedCategory === "kadin-aksesuar" ||
        selectedCategory === "erkek-taki" ||
        selectedCategory === "kadin-taki"
      ) {
        // Aksesuar/Takı kategorisi - renk ve özel özellikler
        if (variants.beden) {
          // Aksesuarlar için gereksiz beden bilgisini kaldır
          delete variants.beden;
        }

        // Aksesuar renklerini filtrele
        if (variants.renk) {
          const accessoryColors = variants.renk.filter((color) =>
            [
              "altın",
              "gümüş",
              "rose",
              "siyah",
              "beyaz",
              "kahverengi",
              "lacivert",
              "gri",
              "kırmızı",
              "mavi",
              "yeşil",
              "pembe",
              "mor",
            ].includes(color.toLowerCase())
          );
          variants.renk = accessoryColors;
        }
      }
    }

    // Bu kategorilerdeki ürünlerden etiketleri (tags) al - line filtrelemesi için
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        category: variantCategoryFilter,
      },
      select: {
        tags: true,
      },
    });

    // Etiketleri topla
    const allTags = products.flatMap((product) => product.tags);
    const uniqueTags = [...new Set(allTags)];

    // Fiyat aralığını hesapla
    const priceRange = await prisma.product.aggregate({
      where: {
        isActive: true,
        category: variantCategoryFilter,
      },
      _min: {
        price: true,
      },
      _max: {
        price: true,
      },
    });

    return NextResponse.json({
      categories: categoriesWithProducts.map((cat) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
      })),
      variants,
      lines: uniqueTags, // Tags'ları line olarak kullan
      priceRange: {
        min: priceRange._min.price || 0,
        max: priceRange._max.price || 1000,
      },
      gender,
      selectedCategory,
    });
  } catch (error) {
    console.error("Filters API Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch filters" },
      { status: 500 }
    );
  }
}
