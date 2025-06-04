# NextTicaret - E-Ticaret Platformu

Modern, ölçeklenebilir ve kullanıcı dostu bir e-ticaret platformu. Next.js 15, TypeScript, Prisma ve TailwindCSS kullanılarak geliştirilmiştir.

## 🚀 Özellikler

### 1. Ürün Yönetimi

- ✅ Ürün ekleme/silme/güncelleme (admin paneli)
- ✅ Ürün görselleri yükleme desteği
- ✅ Ürün açıklaması, fiyatı, stoku girilme
- ✅ Ürün kategorilere ayırma
- ✅ Ürün varyantları (renk, beden vb.)
- ✅ Ürün etiketleme (indirimli, yeni vb.)
- ✅ SEO uyumlu URL yapısı
- ✅ Ürün listeleme/sıralama filtreleri
- ✅ Ürün sayfasında benzer ürünler
- ✅ Ürün detay sayfasında görsel galeri

### 2. Admin Paneli

- ✅ Güvenli giriş sistemi (sadece admin erişimi)
- ✅ Ürün CRUD işlemleri
- ✅ Sipariş listesi ve yönetimi
- ✅ Kullanıcı listesi ve rolleri
- ✅ Kategori yönetimi
- ✅ Kupon/indirim kodu oluşturma
- ✅ Dashboard sayfası (istatistikler)
- ✅ Hatalı sipariş/ödeme tespiti
- ✅ Site içi mesajlar (bildirimler)
- ✅ Mobil uyumlu ve responsive tasarım

## 🛠️ Teknolojiler

- **Framework:** Next.js 15
- **Language:** TypeScript
- **Database:** PostgreSQL + Prisma ORM
- **Styling:** TailwindCSS + shadcn/ui
- **Authentication:** JWT + bcryptjs
- **File Upload:** Cloudinary (entegre hazır)
- **Payment:** Stripe (entegre hazır)
- **State Management:** Zustand
- **Form Handling:** React Hook Form + Zod
- **Icons:** Lucide React
- **File Storage:** AWS S3

## 📦 Kurulum

1. **Projeyi klonlayın:**

```bash
git clone <repository-url>
cd nextticaret
```

2. **Bağımlılıkları yükleyin:**

```bash
npm install
```

3. **Çevre değişkenlerini ayarlayın:**
   `.env` dosyası oluşturun:

```env
DATABASE_URL="your-postgresql-connection-string"
JWT_SECRET="your-jwt-secret"
NEXTAUTH_SECRET="your-nextauth-secret"
CLOUDINARY_CLOUD_NAME="your-cloudinary-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-api-key"
CLOUDINARY_API_SECRET="your-cloudinary-api-secret"
STRIPE_SECRET_KEY="your-stripe-secret-key"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="your-stripe-publishable-key"

# AWS S3 Configuration (Gerekli)
AWS_REGION="eu-west-1"
AWS_ACCESS_KEY_ID="your-aws-access-key-id"
AWS_SECRET_ACCESS_KEY="your-aws-secret-access-key"
AWS_BUCKET_NAME="your-s3-bucket-name"

# Email (Opsiyonel)
EMAIL_FROM="noreply@yourdomain.com"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
```

4. **Veritabanını ayarlayın:**

```bash
npx prisma migrate dev
npx prisma generate
```

5. **Admin kullanıcı oluşturun:**

```bash
npx prisma studio
# Veya kod içerisinde seed scripti kullanın
```

6. **Projeyi başlatın:**

```bash
npm run dev
```

## 📁 Proje Yapısı

```
src/
├── app/                    # Next.js App Router
│   ├── admin/             # Admin panel sayfaları
│   │   ├── dashboard/     # Dashboard
│   │   ├── products/      # Ürün yönetimi
│   │   ├── categories/    # Kategori yönetimi
│   │   ├── orders/        # Sipariş yönetimi
│   │   └── users/         # Kullanıcı yönetimi
│   ├── api/               # API endpoints
│   │   ├── admin/         # Admin API'ları
│   │   ├── auth/          # Authentication
│   │   └── products/      # Ürün API'ları
│   ├── products/          # Ürün sayfaları
│   └── cart/              # Sepet sayfası
├── components/            # React bileşenleri
│   ├── ui/               # shadcn/ui bileşenleri
│   └── ...               # Diğer bileşenler
├── lib/                  # Utility fonksiyonları
│   ├── auth.ts           # Authentication
│   ├── prisma.ts         # Prisma client
│   └── utils.ts          # Yardımcı fonksiyonlar
├── types/                # TypeScript tip tanımları
└── styles/               # CSS stilleri
```

## 🎯 Kullanım

### Admin Paneli

1. `/admin` adresine gidin
2. Admin hesabıyla giriş yapın
3. Dashboard'da genel istatistikleri görün
4. Ürün, kategori, sipariş yönetimi yapın

### Ürün Yönetimi

- Yeni ürün eklemek için: Admin Panel > Ürünler > Yeni Ürün
- Kategorileri yönetmek için: Admin Panel > Kategoriler
- Stok durumunu takip edin: Dashboard > Düşük Stok

### Sipariş Yönetimi

- Tüm siparişleri görün: Admin Panel > Siparişler
- Sipariş durumlarını güncelleyin
- Ödeme durumlarını kontrol edin

## 🔧 Özelleştirme

### Yeni Ürün Alanları Ekleme

1. `prisma/schema.prisma` dosyasını güncelleyin
2. Migration oluşturun: `npx prisma migrate dev`
3. Admin formlarda ilgili alanları ekleyin

### Yeni Ödeme Yöntemi Ekleme

1. `src/lib/payment.ts` dosyasında yeni provider ekleyin
2. Checkout sayfasında seçenek ekleyin
3. Webhook'ları yapılandırın

## 📊 Veritabanı Şeması

Proje aşağıdaki ana tablolara sahiptir:

- **Users**: Kullanıcı bilgileri ve roller
- **Products**: Ürün bilgileri ve stok
- **Categories**: Ürün kategorileri
- **Orders**: Siparişler ve durumları
- **CartItems**: Sepet öğeleri
- **ProductVariants**: Ürün varyantları
- **Coupons**: İndirim kuponları

## 🚀 Deployment

### Vercel (Önerilen)

1. Vercel'e repository'yi bağlayın
2. Çevre değişkenlerini ayarlayın
3. PostgreSQL veritabanını bağlayın
4. Deploy edin

### Railway/Render

1. Railway/Render'a repository'yi bağlayın
2. PostgreSQL servisini ekleyin
3. Çevre değişkenlerini ayarlayın
4. Deploy edin

## 🤝 Katkıda Bulunma

1. Fork'layın
2. Feature branch oluşturun (`git checkout -b feature/yeni-ozellik`)
3. Commit'leyin (`git commit -am 'Yeni özellik eklendi'`)
4. Push'layın (`git push origin feature/yeni-ozellik`)
5. Pull Request oluşturun

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 📞 Destek

Sorularınız için:

- GitHub Issues
- Email: [contactcaglarbora@gmail.com]

---

**Not:** Bu proje aktif geliştirme aşamasındadır. Yeni özellikler sürekli eklenmektedir.
