import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            Giyim Dünyasına Hoş Geldiniz
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Erkek ve kadın giyimde en trend parçalar, kaliteli kumaşlar ve uygun fiyatlarla
            stilinizi yansıtın
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Güvenli Alışveriş
              </h3>
              <p className="text-gray-600">
                SSL sertifikası ve güvenli ödeme sistemi ile alışveriş yapın.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Hızlı Kargo
              </h3>
              <p className="text-gray-600">
                24 saat içinde kargoya verilen siparişler ile hızlı teslimat.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 2.25A9.75 9.75 0 1021.75 12 9.75 9.75 0 0012 2.25z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                7/24 Destek
              </h3>
              <p className="text-gray-600">
                Müşteri hizmetlerimiz her zaman yanınızda, sorularınızı
                yanıtlıyoruz.
              </p>
            </div>
          </div>

          <div className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              Giyim Kategorileri
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Erkek Giyim */}
              <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                <div className="flex items-center mb-4">
                  <div className="text-3xl mr-3">👔</div>
                  <h3 className="text-xl font-semibold text-gray-900">Erkek Giyim</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/products/category/erkek-ust-giyim" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Üst Giyim
                  </Link>
                  <Link href="/products/category/erkek-alt-giyim" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Alt Giyim
                  </Link>
                  <Link href="/products/category/erkek-takim-giyim" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Takım Giyim
                  </Link>
                  <Link href="/products/category/erkek-spor-giyim" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Spor Giyim
                  </Link>
                  <Link href="/products/category/erkek-aksesuar" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Aksesuar
                  </Link>
                  <Link href="/products/category/erkek-ayakkabi" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Ayakkabı
                  </Link>
                </div>
              </div>

              {/* Kadın Giyim */}
              <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                <div className="flex items-center mb-4">
                  <div className="text-3xl mr-3">👗</div>
                  <h3 className="text-xl font-semibold text-gray-900">Kadın Giyim</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/products/category/kadin-ust-giyim" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Üst Giyim
                  </Link>
                  <Link href="/products/category/kadin-alt-giyim" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Alt Giyim
                  </Link>
                  <Link href="/products/category/kadin-elbise-tulum" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Elbise & Tulum
                  </Link>
                  <Link href="/products/category/kadin-spor-giyim" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Spor Giyim
                  </Link>
                  <Link href="/products/category/kadin-aksesuar" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Aksesuar
                  </Link>
                  <Link href="/products/category/kadin-ayakkabi" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    Ayakkabı
                  </Link>
                </div>
              </div>
            </div>

            {/* Öne Çıkan Alt Kategoriler */}
            <div className="mt-12">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Popüler Ürün Kategorileri</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                <Link href="/products/category/erkek-tisort" className="bg-white p-4 rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer text-center">
                  <div className="text-2xl mb-2">👕</div>
                  <h4 className="font-medium text-gray-900 text-sm">Erkek Tişört</h4>
                </Link>
                <Link href="/products/category/kadin-elbise" className="bg-white p-4 rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer text-center">
                  <div className="text-2xl mb-2">👗</div>
                  <h4 className="font-medium text-gray-900 text-sm">Kadın Elbise</h4>
                </Link>
                <Link href="/products/category/erkek-kot-pantolon" className="bg-white p-4 rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer text-center">
                  <div className="text-2xl mb-2">👖</div>
                  <h4 className="font-medium text-gray-900 text-sm">Kot Pantolon</h4>
                </Link>
                <Link href="/products/category/kadin-spor-ayakkabi" className="bg-white p-4 rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer text-center">
                  <div className="text-2xl mb-2">👟</div>
                  <h4 className="font-medium text-gray-900 text-sm">Spor Ayakkabı</h4>
                </Link>
                <Link href="/products/category/erkek-takim-elbise" className="bg-white p-4 rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer text-center">
                  <div className="text-2xl mb-2">🤵</div>
                  <h4 className="font-medium text-gray-900 text-sm">Takım Elbise</h4>
                </Link>
                <Link href="/products/category/kadin-canta" className="bg-white p-4 rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer text-center">
                  <div className="text-2xl mb-2">👜</div>
                  <h4 className="font-medium text-gray-900 text-sm">Kadın Çanta</h4>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
