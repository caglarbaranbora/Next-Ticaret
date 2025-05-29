# NextTicaret - Modern E-Ticaret Platformu

Next.js 15, TypeScript, Prisma ve PostgreSQL ile geliştirilmiş modern e-ticaret platformu.

## 🚀 Özellikler

### ✅ Tamamlanan Özellikler

#### 🔐 Kullanıcı Yönetimi & Güvenlik

- [x] Kullanıcı kayıt olma (email, şifre, ad-soyad)
- [x] Güvenli giriş yapma (JWT token ile)
- [x] Şifremi unuttum/resetleme sistemi
- [x] E-posta doğrulama mekanizması
- [x] Rate limiting (brute force koruması)
- [x] Hesap kilitleme (başarısız girişlerde)
- [x] Şifre güvenliği (bcrypt hash)
- [x] Input sanitization
- [x] XSS ve CSRF korumaları
- [x] Güvenlik başlıkları (CSP, X-Frame-Options, vb.)

#### 🛡️ Admin & Yetkilendirme

- [x] Role-based access control (USER/ADMIN)
- [x] Admin sayfaları koruması
- [x] API endpoint güvenliği
- [x] Middleware ile rota koruması

#### 📧 E-posta Sistemi

- [x] E-posta doğrulama
- [x] Şifre sıfırlama e-postaları
- [x] Responsive HTML e-posta şablonları
- [x] Nodemailer entegrasyonu

### 🔄 Devam Eden / Planlanmış Özellikler

#### 👤 Kullanıcı Profili

- [ ] Profil bilgilerini güncelleme
- [ ] Şifre değiştirme
- [ ] Adres yönetimi
- [ ] Sipariş geçmişi
- [ ] Kullanıcı silme/dondurma

#### 🛒 E-Ticaret

- [ ] Ürün yönetimi
- [ ] Sepet işlemleri
- [ ] Sipariş yönetimi
- [ ] Ödeme entegrasyonu (Stripe)
- [ ] Kargo takibi

#### 📱 Ek Özellikler

- [ ] OTP doğrulama
- [ ] Sosyal medya girişi
- [ ] Çoklu dil desteği
- [ ] PWA (Progressive Web App)

## 🛠️ Teknolojiler

- **Frontend:** Next.js 15, TypeScript, TailwindCSS, Shadcn UI
- **Backend:** Next.js API Routes, Prisma ORM
- **Veritabanı:** PostgreSQL
- **Güvenlik:** JWT, bcrypt, Rate limiting
- **E-posta:** Nodemailer
- **UI Kütüphanesi:** Shadcn UI, Lucide Icons

## ⚡ Kurulum

### 1. Proje Klonlama

```bash
git clone <repo-url>
cd nextticaret
```

### 2. Bağımlılıkları Yükleme

```bash
npm install
```

### 3. Environment Variables

`.env` dosyası oluşturun ve aşağıdaki değişkenleri ekleyin:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/nextticaret"

# JWT Secret
JWT_SECRET="your-super-secret-jwt-key-here-make-it-long-and-random"

# App URLs
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="NextTicaret"

# Email Configuration
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"
EMAIL_FROM="your-email@gmail.com"
EMAIL_FROM_NAME="NextTicaret"
```

### 4. Veritabanı Kurulumu

```bash
# Prisma client oluştur
npx prisma generate

# Veritabanı şemasını uygula
npx prisma db push
```

### 5. Projeyi Çalıştırma

```bash
npm run dev
```

Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresini açın.

## 📁 Proje Yapısı

```
src/
├── app/                    # Next.js 15 App Router
│   ├── (auth)/            # Auth sayfaları
│   │   ├── login/
│   │   ├── register/
│   │   ├── forgot-password/
│   │   ├── reset-password/
│   │   └── verify-email/
│   ├── admin/             # Admin sayfaları
│   ├── api/               # API Routes
│   │   └── auth/          # Auth endpoints
│   └── profile/           # Kullanıcı profil sayfaları
├── components/            # Reusable components
│   └── ui/               # Shadcn UI components
├── lib/                  # Utility functions
│   ├── auth.ts           # Auth yardımcıları
│   ├── email.ts          # E-posta servisi
│   ├── utils.ts          # Genel utility'ler
│   └── db.ts            # Veritabanı bağlantısı
└── middleware.ts         # Next.js middleware (güvenlik)
```

## 🔒 Güvenlik Özellikleri

### Rate Limiting

- Genel istekler: 100/15dk
- Auth istekleri: 20/15dk
- IP bazlı sınırlama

### Hesap Güvenliği

- 5 başarısız girişte hesap kilitleme
- Kademeli kilitleme süresi (5-60 dakika)
- E-posta doğrulama zorunluluğu

### HTTP Güvenlik Başlıkları

- Content Security Policy (CSP)
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection

### Input Validation & Sanitization

- HTML encoding
- Email/şifre validasyonu
- SQL injection koruması (Prisma)

## 📝 API Endpoints

### Auth Endpoints

```
POST /api/auth/register      # Kullanıcı kayıt
POST /api/auth/login         # Kullanıcı giriş
POST /api/auth/logout        # Çıkış
POST /api/auth/forgot-password   # Şifre sıfırlama talebi
POST /api/auth/reset-password    # Şifre sıfırlama
GET  /api/auth/verify-email      # E-posta doğrulama
POST /api/auth/resend-verification # Doğrulama e-postası yeniden gönder
GET  /api/auth/me               # Mevcut kullanıcı bilgisi
```

# E-posta Konfigürasyon Rehberi

Bu proje e-posta gönderimi için nodemailer kullanır. Mail gönderimi çalışması için `.env.local` dosyasına aşağıdaki değişkenleri eklemeniz gerekir:

## Gmail Kullanımı (Önerilen)

1. Gmail hesabınızda 2-factor authentication aktif olmalı
2. App Password oluşturun: https://myaccount.google.com/apppasswords
3. Aşağıdaki ayarları `.env.local` dosyasına ekleyin:

```bash
# E-posta Ayarları
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-16-digit-app-password"
EMAIL_FROM="your-email@gmail.com"
EMAIL_FROM_NAME="NextTicaret"
```

## Diğer E-posta Sağlayıcıları

### Outlook/Hotmail

```bash
EMAIL_HOST="smtp-mail.outlook.com"
EMAIL_PORT="587"
EMAIL_USER="your-email@outlook.com"
EMAIL_PASS="your-password"
```

### Yahoo Mail

```bash
EMAIL_HOST="smtp.mail.yahoo.com"
EMAIL_PORT="587"
EMAIL_USER="your-email@yahoo.com"
EMAIL_PASS="your-app-password"
```

## Test Etme

1. Projeyi başlatın: `npm run dev`
2. Mail test endpoint'ini kullanın:
   ```bash
   curl -X POST http://localhost:3000/api/test-email \
   -H "Content-Type: application/json" \
   -d '{"email":"test@example.com"}'
   ```

## Sorun Giderme

### "Invalid login" Hatası

- Gmail için App Password kullandığınızdan emin olun
- 2-factor authentication aktif olmalı

### "Connection timeout" Hatası

- PORT numarasını kontrol edin
- Firewall ayarlarını kontrol edin

### "Authentication failed" Hatası

- E-posta ve şifre doğru olmalı
- SMTP ayarları doğru olmalı

## Güvenlik Notları

- `.env.local` dosyası Git'e commitlenmez
- App Password'lar güvenlidir ve sadece uygulamalar için kullanılır
- Gerçek şifrenizi asla kod içinde yazmayın

## 🚀 Deployment

### Vercel (Önerilen)

1. GitHub'a push edin
2. Vercel'de projeyi import edin
3. Environment variables'ları ayarlayın
4. Deploy edin

### Diğer Platformlar

- Docker desteği eklenecek
- Railway, Netlify uyumluluğu

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit edin (`git commit -m 'Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 📞 İletişim

Sorularınız için GitHub Issues kullanabilirsiniz.
