import { useEffect, useState } from "react";
import api from "@/api/axios";
import endpoints from "@/api/endpoints";
import type { Pengumuman, PengumumanResponse } from "@/api/types";

const PengumumanSection = () => {
  const [items, setItems] = useState<Pengumuman[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPengumuman = async () => {
      try {
        setLoading(true);
        const res = await api.get<PengumumanResponse>(endpoints.publicPengumuman.getTerbaru);
        setItems(res.data.data || []);
        setError(null);
      } catch (err: any) {
        console.error("Gagal mengambil pengumuman:", err);
        setError("Gagal memuat pengumuman. Coba lagi nanti.");
      } finally {
        setLoading(false);
      }
    };

    fetchPengumuman();
  }, []);

  return (
    <section className="container mx-auto px-6 lg:px-12 mt-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <p className="text-xs font-semibold text-teal-700 uppercase tracking-[0.08em]">
            Pengumuman
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-800">
            Info Terbaru
          </h2>
          <p className="text-sm text-gray-500">
            Pengumuman penting yang perlu diketahui.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-rose-50 text-rose-700 px-4 py-3 border border-rose-100">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[...Array(4)].map((_, idx) => (
            <div key={idx} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm animate-pulse">
              <div className="h-4 w-40 bg-gray-200 rounded mb-2" />
              <div className="h-3 w-56 bg-gray-200 rounded mb-4" />
              <div className="h-3 w-24 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm hover:shadow-md hover:-translate-y-[2px] transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                    {item.judul}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-3">
                    {item.isi}
                  </p>
                </div>
                {item.kategori && (
                  <span className="text-xs px-2 py-1 rounded-full bg-teal-50 text-teal-700 font-semibold whitespace-nowrap">
                    {item.kategori}
                  </span>
                )}
              </div>
              <div className="mt-3 text-xs text-gray-500 flex flex-wrap gap-3">
                {item.tanggal && <span>🗓 {item.tanggal}</span>}
                {item.lokasi && <span>📍 {item.lokasi}</span>}
              </div>
            </div>
          ))}
          {items.length === 0 && !loading && !error && (
            <div className="col-span-full text-center text-gray-500 py-8 border border-dashed border-gray-200 rounded-xl bg-white">
              Belum ada pengumuman.
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default PengumumanSection;







