export default function AdminOrdersPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Sipariş Yönetimi
      </h1>
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Siparişler</h2>
        </div>
        <div className="p-6">
          <p className="text-gray-500">Henüz sipariş bulunmuyor.</p>
        </div>
      </div>
    </div>
  );
}
