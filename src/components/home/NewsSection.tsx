// NewsSection.tsx
import Image from "next/image";
import { useEffect, useState } from "react";
import api from "@/api/axios";
import endpoints from "@/api/endpoints";
import Link from "next/link";

interface NewsItem {
  title: string;
  category: string;
  img: string;
  slug: string;
}

const NewsSection = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  useEffect(() => {
    setLoading(true);
    setError(null);
    api.get(endpoints.publicPosts.getPostHomepage)
      .then(res => {
        let posts = res.data?.data;
        if (!posts) posts = [];
        if (!Array.isArray(posts)) posts = [posts];
        const mapped = posts.map((post: { title: string; category?: { name: string }; image: string; slug: string }) => ({
          title: post.title,
          category: post.category?.name || "-",
          img: post.image,
          slug: post.slug,
        }));
        setNews(mapped);
        setLoading(false);
      })
      .catch(() => {
        setError("Gagal memuat berita");
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <section className="w-full rounded-2xl bg-white p-6 sm:p-8 relative overflow-hidden">
      <div className="relative z-10 mb-6">
        <div className="inline-block bg-teal-600 text-white px-4 py-2 rounded-full text-sm font-semibold mb-4">
          BERITA TERKINI
        </div>
        <h3 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Berita & Informasi</h3>
        <p className="text-gray-600 text-sm">Update terbaru seputar kegiatan pondok</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 relative z-10">
        <div className="row-span-2 rounded-xl overflow-hidden bg-gray-100 animate-pulse border border-gray-200">
          <div className="h-64 sm:h-80 bg-gray-200"></div>
          <div className="p-4">
            <div className="h-5 bg-gray-200 rounded mb-2 w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl overflow-hidden bg-gray-100 animate-pulse border border-gray-200">
            <div className="h-32 bg-gray-200"></div>
            <div className="p-3">
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
          <div className="rounded-xl overflow-hidden bg-gray-100 animate-pulse border border-gray-200">
            <div className="h-32 bg-gray-200"></div>
            <div className="p-3">
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
  if (error) return (
    <section className="w-full rounded-2xl bg-white p-6 sm:p-8 relative overflow-hidden">
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Gagal Memuat Berita</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="bg-teal-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-teal-700 transition-all duration-300"
        >
          Coba Lagi
        </button>
      </div>
    </section>
  );

  if (!news || news.length < 3) return (
    <section className="w-full rounded-2xl bg-white p-6 sm:p-8 relative overflow-hidden">
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Belum Ada Berita</h3>
        <p className="text-gray-600">Berita terbaru akan segera hadir</p>
      </div>
    </section>
  );

  return (
    <section className="w-full rounded-2xl bg-white p-6 sm:p-8 relative overflow-hidden">
      {/* Header */}
      <div className="relative z-10 mb-6">
        <div className="inline-block bg-teal-600 text-white px-4 py-2 rounded-full text-sm font-semibold mb-4">
          BERITA TERKINI
        </div>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Berita & Informasi</h3>
            <p className="text-gray-600 text-sm">Update terbaru seputar kegiatan pondok</p>
          </div>
          <Link
            href="/news"
            className="group flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300 text-sm"
          >
            <span>Lihat Semua</span>
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 relative z-10">
        {/* Featured News - Kiri besar */}
        <Link
          href={`/news/${news[0].slug}`}
          className="group row-span-2 col-span-1 rounded-xl overflow-hidden relative cursor-pointer bg-white border border-gray-200 hover:border-teal-300 hover:shadow-lg transition-all duration-300"
        >
          <div className="relative h-56 sm:h-64 lg:h-72 overflow-hidden">
            {news[0].img && !imageErrors.has(news[0].img) ? (
              <Image
                src={news[0].img}
                alt={news[0].title}
                width={400}
                height={400}
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                onError={() => {
                  setImageErrors(prev => new Set(prev).add(news[0].img));
                }}
              />
            ) : (
              <div className="w-full h-full bg-teal-100 flex items-center justify-center">
                <svg className="w-12 h-12 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>

            {/* Category badge */}
            <div className="absolute top-3 left-3 bg-teal-600 text-white text-xs px-3 py-1.5 rounded-full font-semibold z-10">
              {news[0].category}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <h3 className="text-gray-800 text-lg sm:text-xl font-bold mb-2 line-clamp-2 group-hover:text-teal-600 transition-colors">
              {news[0].title}
            </h3>
            <div className="flex items-center gap-2 text-gray-500 text-xs">
              <div className="w-1.5 h-1.5 bg-teal-600 rounded-full"></div>
              <span>Baca selengkapnya</span>
            </div>
          </div>
        </Link>

        {/* Secondary News - Kanan atas */}
        <Link
          href={`/news/${news[1].slug}`}
          className="group col-span-1 rounded-xl overflow-hidden relative cursor-pointer bg-white border border-gray-200 hover:border-teal-300 hover:shadow-lg transition-all duration-300"
        >
          <div className="relative h-32 sm:h-36 overflow-hidden">
            {news[1].img && !imageErrors.has(news[1].img) ? (
              <Image
                src={news[1].img}
                alt={news[1].title}
                width={400}
                height={180}
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                onError={() => {
                  setImageErrors(prev => new Set(prev).add(news[1].img));
                }}
              />
            ) : (
              <div className="w-full h-full bg-teal-100 flex items-center justify-center">
                <svg className="w-8 h-8 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent"></div>

            <div className="absolute top-2 left-2 bg-teal-600 text-white text-xs px-2 py-1 rounded-full font-semibold z-10">
              {news[1].category}
            </div>
          </div>

          <div className="p-3 sm:p-4">
            <h3 className="text-gray-800 text-sm sm:text-base font-bold line-clamp-2 group-hover:text-teal-600 transition-colors">
              {news[1].title}
            </h3>
          </div>
        </Link>

        {/* Secondary News - Kanan bawah */}
        <Link
          href={`/news/${news[2].slug}`}
          className="group col-span-1 rounded-xl overflow-hidden relative cursor-pointer bg-white border border-gray-200 hover:border-teal-300 hover:shadow-lg transition-all duration-300"
        >
          <div className="relative h-32 sm:h-36 overflow-hidden">
            {news[2].img && !imageErrors.has(news[2].img) ? (
              <Image
                src={news[2].img}
                alt={news[2].title}
                width={400}
                height={180}
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                onError={() => {
                  setImageErrors(prev => new Set(prev).add(news[2].img));
                }}
              />
            ) : (
              <div className="w-full h-full bg-teal-100 flex items-center justify-center">
                <svg className="w-8 h-8 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent"></div>

            <div className="absolute top-2 left-2 bg-teal-600 text-white text-xs px-2 py-1 rounded-full font-semibold z-10">
              {news[2].category}
            </div>
          </div>

          <div className="p-3 sm:p-4">
            <h3 className="text-gray-800 text-sm sm:text-base font-bold line-clamp-2 group-hover:text-teal-600 transition-colors">
              {news[2].title}
            </h3>
          </div>
        </Link>
      </div>


    </section>
  );
};

export default NewsSection;
