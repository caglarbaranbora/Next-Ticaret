export default function AdminPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900">Kullanıcılar</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">-</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900">Siparişler</h3>
          <p className="text-3xl font-bold text-green-600 mt-2">-</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900">Ürünler</h3>
          <p className="text-3xl font-bold text-purple-600 mt-2">-</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900">Gelir</h3>
          <p className="text-3xl font-bold text-yellow-600 mt-2">₺0</p>
        </div>
      </div>
    </div>
  );
}
