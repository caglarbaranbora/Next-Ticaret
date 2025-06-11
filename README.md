# NextTicaret - Modern E-Ticaret Platformu

🛒 **NextTicaret**, Next.js 15.3.2 tabanlı, modern ve ölçeklenebilir bir e-ticaret platformudur. TypeScript, Prisma ORM, TailwindCSS ve shadcn/ui kullanılarak geliştirilmiş olup, profesyonel e-ticaret sitesi ihtiyaçlarını karşılamak üzere tasarlanmıştır.

## 🌟 Öne Çıkan Özellikler

### 🎨 Modern UI/UX

- **Responsive Tasarım**: Mobil, tablet ve desktop uyumlu
- **Dark/Light Mode**: Kullanıcı tercih edebilir tema sistemi
- **shadcn/ui**: Modern ve erişilebilir UI bileşenleri
- **TailwindCSS**: Hızlı ve özelleştirilebilir styling
- **Amazon Benzeri Tasarım**: Kullanıcı dostu arayüz

### 🛍️ Ürün Yönetimi

- **Kapsamlı Ürün CRUD**: Ekleme, düzenleme, silme işlemleri
- **Gelişmiş Varyant Sistemi**: Renk, beden, malzeme vb.
- **Çoklu Görsel Desteği**: AWS S3 entegrasyonu ile
- **SEO Optimizasyonu**: Meta tags, slug yapısı
- **Kategori Sistemi**: Hiyerarşik kategori yapısı
- **Etiket Sistemi**: NEW, SALE, FEATURED, LIMITED, BESTSELLER
- **Stok Takibi**: Gerçek zamanlı stok kontrolü
- **Fiyat Yönetimi**: Normal fiyat, karşılaştırma fiyatı, maliyet

### 🎯 Kullanıcı Deneyimi

- **Hızlı Arama**: Ürün adı ve açıklamasında arama
- **Gelişmiş Filtreleme**: Kategori, fiyat, etiket filtreleri
- **Sıralama Seçenekleri**: Fiyat, tarih, popülerlik
- **Sepet Yönetimi**: Zustand ile state management
- **Favori Ürünler**: Wishlist özelliği
- **Ürün Karşılaştırma**: Özellik karşılaştırması

### 💳 Ödeme ve Sipariş

- **Güvenli Ödeme**: Stripe entegrasyonu
- **Sipariş Takibi**: Gerçek zamanlı sipariş durumu
- **Adres Yönetimi**: Çoklu teslimat adresi
- **Kupon Sistemi**: İndirim kuponları ve promosyonlar
- **Fatura Sistemi**: Otomatik fatura oluşturma

### 👨‍💼 Admin Paneli

- **Dashboard**: Gelişmiş analitik ve istatistikler
- **Ürün Yönetimi**: Bulk operations, import/export
- **Sipariş Yönetimi**: Sipariş durumu güncelleme
- **Kullanıcı Yönetimi**: Roller ve izinler
- **Raporlama**: Satış, stok, kullanıcı raporları
- **Ayarlar**: Site geneli konfigürasyon

### ⭐ Değerlendirme Sistemi

- **Ürün Yorumları**: Müşteri değerlendirmeleri
- **Yıldız Puanlama**: 1-5 yıldız sistemi
- **Fotoğraflı Yorumlar**: AWS S3 ile fotoğraf yükleme
- **Doğrulanmış Alım**: Satın alan müşteri doğrulaması
- **Rating Ortalaması**: Product card'larda gerçek veriler

## 🛠️ Teknoloji Stack'i

### Frontend

- **Next.js 15.3.2**: React framework with App Router
- **TypeScript**: Type-safe development
- **TailwindCSS**: Utility-first CSS framework
- **shadcn/ui**: High-quality React components
- **Lucide React**: Beautiful SVG icons
- **React Hook Form**: Form handling
- **Zod**: Schema validation
- **Sonner**: Toast notifications
- **date-fns**: Date manipulation

### Backend

- **Next.js API Routes**: RESTful API endpoints
- **Prisma ORM**: Database toolkit
- **PostgreSQL**: Primary database
- **JWT**: Authentication tokens
- **bcryptjs**: Password hashing
- **Stripe**: Payment processing

### State Management

- **Zustand**: Lightweight state management
- **Local Storage**: Persistence for cart/favorites

### Storage & CDN

- **AWS S3**: Image and file storage
- **CloudFront**: CDN for fast delivery

### Development Tools

- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Husky**: Git hooks
- **TypeScript**: Static type checking

## 📦 Kurulum ve Çalıştırma

### 1. Ön Gereksinimler

```bash
Node.js 18+
npm veya yarn
PostgreSQL 14+
AWS Account (S3 için)
```

### 2. Projeyi Klonlayın

```bash
git clone https://github.com/your-username/nextticaret.git
cd nextticaret
```

### 3. Bağımlılıkları Yükleyin

```bash
npm install
# veya
yarn install
```

### 4. Çevre Değişkenlerini Ayarlayın

`.env` dosyası oluşturun:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/nextticaret"

# Authentication
JWT_SECRET="your-super-secret-jwt-key-here"
NEXTAUTH_SECRET="your-nextauth-secret-key"

# AWS S3 Configuration
AWS_REGION="eu-north-1"
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_BUCKET_NAME="your-s3-bucket-name"

# Stripe Payment
STRIPE_SECRET_KEY="sk_test_your-stripe-secret-key"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_your-stripe-publishable-key"

# Email (Opsiyonel)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
EMAIL_FROM="noreply@yourdomain.com"

# Other
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 5. Veritabanını Ayarlayın

```bash
# Prisma migration'ları çalıştır
npx prisma migrate dev

# Prisma client'ı generate et
npx prisma generate

# (Opsiyonel) Seed data ekle
npx prisma db seed
```

### 6. AWS S3 Bucket'ını Yapılandırın

1. AWS Console'da S3 bucket oluşturun
2. Public read access ayarlayın
3. CORS policy'sini yapılandırın:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["PUT", "POST", "DELETE"],
    "AllowedOrigins": ["http://localhost:3000", "https://yourdomain.com"],
    "ExposeHeaders": []
  }
]
```

### 7. Geliştirme Sunucusunu Başlatın

```bash
npm run dev
# veya
yarn dev
```

Site `http://localhost:3000` adresinde çalışacak.

### 8. Admin Kullanıcı Oluşturun

```bash
# Prisma Studio ile
npx prisma studio

# Veya doğrudan veritabanında
# Email: admin@example.com
# Şifre: admin123
# Role: ADMIN
```

## 📁 Proje Yapısı

```
nextticaret/
├── public/                    # Statik dosyalar
│   ├── assets/               # Görseller, fontlar
│   └── favicon.ico           # Site ikonu
├── prisma/                   # Veritabanı şeması
│   ├── migrations/           # Migration dosyaları
│   ├── schema.prisma         # Prisma şema
│   └── seed.ts              # Seed data
├── src/                      # Kaynak kodlar
│   ├── app/                  # Next.js App Router
│   │   ├── (pages)/         # Grouped routes
│   │   │   ├── about/       # Hakkımızda
│   │   │   ├── contact/     # İletişim
│   │   │   └── privacy/     # Gizlilik
│   │   ├── admin/           # Admin paneli
│   │   │   ├── dashboard/   # Ana sayfa
│   │   │   ├── products/    # Ürün yönetimi
│   │   │   ├── categories/  # Kategori yönetimi
│   │   │   ├── orders/      # Sipariş yönetimi
│   │   │   └── users/       # Kullanıcı yönetimi
│   │   ├── api/             # API endpoints
│   │   │   ├── auth/        # Authentication
│   │   │   ├── products/    # Ürün API'ları
│   │   │   ├── orders/      # Sipariş API'ları
│   │   │   ├── comments/    # Yorum API'ları
│   │   │   └── images/      # Görsel yükleme
│   │   ├── products/        # Ürün sayfaları
│   │   │   ├── [slug]/      # Ürün detay
│   │   │   └── category/    # Kategori sayfası
│   │   ├── cart/            # Sepet
│   │   ├── checkout/        # Ödeme
│   │   ├── login/           # Giriş
│   │   ├── register/        # Kayıt
│   │   └── profile/         # Kullanıcı profili
│   ├── components/          # React bileşenleri
│   │   ├── ui/             # shadcn/ui components
│   │   ├── admin/          # Admin bileşenleri
│   │   ├── product/        # Ürün bileşenleri
│   │   └── layout/         # Layout bileşenleri
│   ├── lib/                # Utility'ler
│   │   ├── auth.ts         # Authentication logic
│   │   ├── prisma.ts       # Prisma client
│   │   ├── aws.ts          # AWS S3 config
│   │   └── utils.ts        # Helper functions
│   ├── store/              # Zustand stores
│   │   ├── authStore.ts    # Auth state
│   │   ├── cartStore.ts    # Cart state
│   │   └── favoritesStore.ts # Favorites state
│   ├── types/              # TypeScript types
│   │   ├── admin.ts        # Admin types
│   │   ├── product.ts      # Product types
│   │   └── user.ts         # User types
│   └── styles/             # Global styles
       └── globals.css      # Global CSS
```

## 🎯 Kullanım Rehberi

### Müşteri Arayüzü

#### Ürün Arama ve Filtreleme

1. Ana sayfada arama çubuğunu kullanın
2. Kategoriler menüsünden kategori seçin
3. Ürünler sayfasında filtreleri kullanın:
   - Fiyat aralığı
   - Kategori
   - Etiketler (Yeni, İndirimli, vb.)

#### Sepet ve Ödeme

1. Ürün sayfasında "Sepete Ekle" butonunu tıklayın
2. Sepet ikonundan sepeti görüntüleyin
3. "Ödemeye Geç" ile checkout sayfasına gidin
4. Adres ve ödeme bilgilerini girin
5. Siparişi tamamlayın

#### Ürün Değerlendirme

1. Satın aldığınız ürün sayfasında "Değerlendirme Yaz" kısmına gidin
2. 1-5 yıldız puanı verin
3. Yorumunuzu yazın
4. Ürün fotoğrafları ekleyin (opsiyonel)
5. "Değerlendirme Gönder" butonuna tıklayın

### Admin Paneli

#### Dashboard

- Genel satış istatistiklerini görüntüleyin
- Son siparişleri takip edin
- Düşük stoklu ürünleri kontrol edin
- Günlük/haftalık/aylık raporları inceleyin

#### Ürün Yönetimi

1. **Yeni Ürün Ekleme:**

   - Admin Panel > Ürünler > Yeni Ürün
   - Ürün bilgilerini doldurun
   - Görselleri yükleyin
   - Varyantları ekleyin
   - Kaydedin

2. **Ürün Düzenleme:**

   - Ürünler listesinde düzenle ikonuna tıklayın
   - Bilgileri güncelleyin
   - Değişiklikleri kaydedin

3. **Toplu İşlemler:**
   - Birden fazla ürün seçin
   - Toplu silme, fiyat güncelleme
   - Stok güncelleme

#### Sipariş Yönetimi

1. Siparişler sayfasında tüm siparişleri görün
2. Sipariş detaylarını incelemek için tıklayın
3. Sipariş durumunu güncelleyin:
   - Beklemede → Hazırlanıyor
   - Hazırlanıyor → Kargoda
   - Kargoda → Teslim Edildi

#### Kategori Yönetimi

1. Yeni kategori oluşturun
2. Kategori hiyerarşisi oluşturun (ana kategori > alt kategori)
3. Kategori resimlerini yükleyin
4. SEO ayarlarını yapın

## 🔧 API Dokümantasyonu

### Authentication Endpoints

#### POST /api/auth/login

Kullanıcı girişi

**Request:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "USER"
  },
  "token": "jwt_token"
}
```

#### POST /api/auth/register

Kullanıcı kaydı

**Request:**

```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123"
}
```

### Product Endpoints

#### GET /api/products

Ürün listesi

**Query Parameters:**

- `search`: Arama terimi
- `category`: Kategori slug'ı
- `featured`: true/false
- `random`: true/false
- `sortBy`: createdAt, price, title
- `sortOrder`: asc, desc
- `page`: Sayfa numarası
- `limit`: Sayfa başına ürün sayısı

**Response:**

```json
{
  "products": [
    {
      "id": "product_id",
      "title": "Ürün Adı",
      "slug": "urun-adi",
      "price": 99.99,
      "comparePrice": 149.99,
      "images": ["url1", "url2"],
      "category": {
        "id": "cat_id",
        "name": "Kategori",
        "slug": "kategori"
      },
      "averageRating": 4.5,
      "reviewCount": 23
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 150,
    "totalPages": 13,
    "hasNext": true,
    "hasPrev": false
  }
}
```

#### GET /api/products/[slug]

Ürün detayı

**Response:**

```json
{
  "product": {
    "id": "product_id",
    "title": "Ürün Adı",
    "description": "Ürün açıklaması",
    "price": 99.99,
    "stock": 50,
    "images": ["url1", "url2"],
    "variants": [
      {
        "id": "variant_id",
        "name": "Renk",
        "value": "Kırmızı",
        "price": 99.99,
        "stock": 10
      }
    ],
    "category": {
      "id": "cat_id",
      "name": "Kategori"
    }
  }
}
```

### Comment Endpoints

#### GET /api/comments?productId=[id]

Ürün yorumları

**Response:**

```json
{
  "success": true,
  "comments": [
    {
      "id": "comment_id",
      "user": {
        "id": "user_id",
        "name": "John Doe",
        "email": "user@example.com"
      },
      "rating": 5,
      "comment": "Harika ürün!",
      "images": ["url1", "url2"],
      "createdAt": "2024-01-01T00:00:00Z",
      "isVerifiedPurchase": true
    }
  ]
}
```

#### POST /api/comments

Yeni yorum ekleme

**Request:**

```json
{
  "productId": "product_id",
  "rating": 5,
  "comment": "Harika ürün!",
  "images": ["url1", "url2"]
}
```

### Image Upload Endpoint

#### POST /api/images/upload

Görsel yükleme

**Request:** FormData with file

**Response:**

```json
{
  "success": true,
  "url": "https://bucket.s3.region.amazonaws.com/products/filename.jpg"
}
```

## 🗄️ Veritabanı Şeması

### Ana Tablolar

#### Users

```sql
- id: String (Primary Key)
- email: String (Unique)
- name: String
- password: String (Hashed)
- role: Role (USER, ADMIN)
- emailVerified: Boolean
- createdAt: DateTime
- updatedAt: DateTime
```

#### Products

```sql
- id: String (Primary Key)
- title: String
- slug: String (Unique)
- description: Text
- price: Float
- comparePrice: Float (Optional)
- stock: Integer
- sku: String (Optional)
- images: String[] (S3 URLs)
- tags: TagType[] (NEW, SALE, FEATURED, etc.)
- isActive: Boolean
- isFeatured: Boolean
- categoryId: String (Foreign Key)
- viewCount: Integer
- salesCount: Integer
- createdAt: DateTime
- updatedAt: DateTime
```

#### Categories

```sql
- id: String (Primary Key)
- name: String
- slug: String (Unique)
- description: Text (Optional)
- image: String (Optional)
- parentId: String (Optional, Self-reference)
- sortOrder: Integer
- isActive: Boolean
- createdAt: DateTime
- updatedAt: DateTime
```

#### Orders

```sql
- id: String (Primary Key)
- userId: String (Foreign Key)
- orderNumber: String (Unique)
- status: OrderStatus (PENDING, PROCESSING, SHIPPED, DELIVERED)
- totalAmount: Float
- shippingFee: Float
- taxAmount: Float
- addressId: String (Foreign Key)
- paymentMethod: String
- paymentId: String (Stripe Payment Intent ID)
- isPaid: Boolean
- createdAt: DateTime
- updatedAt: DateTime
```

#### ProductReviews

```sql
- id: String (Primary Key)
- productId: String (Foreign Key)
- userId: String (Foreign Key)
- name: String
- email: String
- rating: Integer (1-5)
- comment: Text
- title: String (JSON for images)
- isApproved: Boolean
- createdAt: DateTime
```

### İlişkiler

- User → Orders (1:N)
- User → Addresses (1:N)
- User → CartItems (1:N)
- Product → Category (N:1)
- Product → ProductVariants (1:N)
- Product → ProductReviews (1:N)
- Order → OrderItems (1:N)
- Category → Categories (1:N, Self-reference)

## 🚀 Deployment

### Vercel (Önerilen)

1. **Repository'yi Vercel'e bağlayın:**

   ```bash
   # Vercel CLI yükleyin
   npm i -g vercel

   # Deploy edin
   vercel
   ```

2. **Environment Variables ayarlayın:**

   - Vercel Dashboard'da projenizi açın
   - Settings > Environment Variables
   - Tüm .env değişkenlerini ekleyin

3. **Database bağlantısı:**
   - Vercel Postgres kullanın veya
   - External PostgreSQL (Railway, Supabase, etc.)

### Railway

1. **Railway'e deploy:**

   ```bash
   npm install -g @railway/cli
   railway login
   railway init
   railway up
   ```

2. **PostgreSQL ekleyin:**

   ```bash
   railway add postgresql
   ```

3. **Environment variables:**
   ```bash
   railway variables set KEY=value
   ```

### Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: "3.8"
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - postgres

  postgres:
    image: postgres:14
    environment:
      - POSTGRES_DB=nextticaret
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

## 🔒 Güvenlik

### Implemented Security Measures

1. **Authentication & Authorization:**

   - JWT token-based authentication
   - Role-based access control (USER, ADMIN)
   - Password hashing with bcryptjs
   - Protected API routes

2. **Data Validation:**

   - Zod schema validation
   - Input sanitization
   - SQL injection prevention (Prisma ORM)

3. **File Upload Security:**

   - File type validation
   - File size limits
   - Secure S3 upload with signed URLs

4. **CORS & CSP:**
   - Proper CORS configuration
   - Content Security Policy headers

### Security Best Practices

1. **Environment Variables:**

   - Never commit .env files
   - Use strong JWT secrets
   - Rotate API keys regularly

2. **Database Security:**

   - Use connection pooling
   - Enable SSL connections
   - Regular backups

3. **Monitoring:**
   - Log security events
   - Monitor failed login attempts
   - Rate limiting (TODO)

## 📊 Performance

### Optimization Techniques

1. **Next.js Optimizations:**

   - App Router for better performance
   - Dynamic imports for code splitting
   - Image optimization with next/image
   - Static generation where possible

2. **Database Optimizations:**

   - Prisma query optimization
   - Database indexing
   - Connection pooling

3. **Caching:**

   - Next.js built-in caching
   - API response caching
   - Static asset caching via CDN

4. **Bundle Optimization:**
   - Tree shaking
   - Dead code elimination
   - Minification and compression

### Performance Monitoring

```bash
# Bundle analyzer
npm run analyze

# Lighthouse performance testing
npm run lighthouse

# Performance testing
npm run test:performance
```

## 🧪 Testing

### Test Setup

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
```

### Test Structure

```
tests/
├── unit/                 # Unit tests
│   ├── components/       # Component tests
│   ├── lib/             # Utility tests
│   └── api/             # API tests
├── integration/          # Integration tests
├── e2e/                 # End-to-end tests
└── fixtures/            # Test data
```

## 🔄 CI/CD

### GitHub Actions Workflow

```yaml
# .github/workflows/main.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: "18"
      - run: npm ci
      - run: npm run test
      - run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - uses: vercel/action@v1
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
```

## 🤝 Katkıda Bulunma

### Development Workflow

1. **Fork & Clone:**

   ```bash
   git clone https://github.com/your-username/nextticaret.git
   cd nextticaret
   git remote add upstream https://github.com/original/nextticaret.git
   ```

2. **Feature Branch:**

   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Development:**

   ```bash
   npm install
   npm run dev
   # Make your changes
   ```

4. **Testing:**

   ```bash
   npm run test
   npm run lint
   npm run type-check
   ```

5. **Commit & Push:**

   ```bash
   git add .
   git commit -m "feat: Add amazing feature"
   git push origin feature/amazing-feature
   ```

6. **Pull Request:**
   - Create PR from your fork
   - Fill out the PR template
   - Wait for code review

### Code Style

- **ESLint**: Code linting rules
- **Prettier**: Code formatting
- **TypeScript**: Strict type checking
- **Conventional Commits**: Commit message format

### Contribution Guidelines

1. **Bug Reports:**

   - Use issue templates
   - Provide reproduction steps
   - Include system information

2. **Feature Requests:**

   - Describe the use case
   - Provide mockups if applicable
   - Discuss implementation approach

3. **Code Contributions:**
   - Follow coding standards
   - Add tests for new features
   - Update documentation
   - Keep PRs focused and small

## 📝 Changelog

### v1.2.0 (Latest)

- ✅ **NEW**: Amazon-style product review system with photo upload
- ✅ **NEW**: Real-time rating display on product cards
- ✅ **NEW**: Image modal with navigation for review photos
- ✅ **IMPROVED**: Product API now includes rating statistics
- ✅ **IMPROVED**: Enhanced mobile responsive design
- ✅ **FIXED**: Various UI/UX improvements

### v1.1.0

- ✅ **NEW**: Product variant system
- ✅ **NEW**: Advanced filtering options
- ✅ **NEW**: Horizontal product sliders
- ✅ **IMPROVED**: Admin panel functionality
- ✅ **FIXED**: Cart persistence issues

### v1.0.0

- ✅ Initial release
- ✅ Core e-commerce functionality
- ✅ Admin panel
- ✅ Payment integration
- ✅ User authentication

## 📄 Lisans

Bu proje MIT Lisansı altında lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakın.

## 📞 İletişim ve Destek

- **GitHub Issues**: [GitHub Issues](https://github.com/your-username/nextticaret/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/nextticaret/discussions)
- **Email**: support@nextticaret.com
- **Documentation**: [Wiki](https://github.com/your-username/nextticaret/wiki)

## 🙏 Teşekkürler

Bu projeyi geliştirmek için kullanılan açık kaynak projeler:

- [Next.js](https://nextjs.org/)
- [Prisma](https://prisma.io/)
- [TailwindCSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Lucide](https://lucide.dev/)
- [Stripe](https://stripe.com/)
- [AWS](https://aws.amazon.com/)

---

**NextTicaret** ile modern e-ticaret deneyimini yaşayın! 🚀
