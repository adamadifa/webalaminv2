import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import api from "@/api/axios";
import endpoints from "@/api/endpoints";
import Header from "@/components/layouts/Header";
import FooterSection from "@/components/layouts/FooterSection";
import { usePengaturanUmumContext } from "@/contexts/PengaturanUmumContext";
import type { GalleryAlbum } from "@/api/types";

const GalleryKegiatanPage = () => {
  const { pengaturan } = usePengaturanUmumContext();
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [loadingAlbums, setLoadingAlbums] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAlbums = async () => {
      try {
        setLoadingAlbums(true);
        const res = await api.get<GalleryAlbum[]>(endpoints.publicGallery.getAlbums);
        setAlbums(res.data || []);
        setError(null);
      } catch (err: any) {
        console.error("Gagal mengambil album:", err);
        setError("Gagal memuat daftar album. Coba lagi nanti.");
      } finally {
        setLoadingAlbums(false);
      }
    };

    fetchAlbums();
  }, []);

  return (
    <>
      <Head>
        <title>Galery Kegiatan | {pengaturan?.nama_sekolah || "Pesantren Persis 80 Al Amin"}</title>
        <meta
          name="description"
          content="Galeri kegiatan terbaru dengan dokumentasi foto tiap album."
        />
      </Head>
      <div className="min-h-screen bg-gradient-to-b from-[#f0f5ff] to-white font-sans">
        <div className="absolute top-0 left-0 w-[240px] h-[240px] bg-gradient-to-tr from-teal-200 via-teal-100 to-white opacity-30 blur-3xl" />
        <div className="absolute bottom-10 right-0 w-[240px] h-[240px] bg-gradient-to-tr from-teal-200 via-teal-100 to-white opacity-20 blur-3xl" />
        <Header />
        <main className="container mx-auto px-6 lg:px-12 pt-28 pb-16 relative">
          <div className="mb-8 text-center">
            <span className="inline-block px-4 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold tracking-wide">
              Dokumentasi
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-800">
              Galery Kegiatan
            </h1>
            <p className="mt-2 text-gray-600 text-sm sm:text-base max-w-2xl mx-auto">
              Pilih album untuk melihat dokumentasi foto kegiatan terbaru.
            </p>
          </div>

          {/* List Album */}
          <section>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-3">
              Daftar Album
            </h2>
            {error && (
              <div className="mb-4 rounded-lg bg-rose-50 text-rose-700 px-4 py-3 border border-rose-100">
                {error}
              </div>
            )}
            {loadingAlbums ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, idx) => (
                  <div
                    key={idx}
                    className="animate-pulse rounded-2xl bg-white shadow-sm border border-gray-100 p-4"
                  >
                    <div className="h-40 bg-gray-200 rounded-xl mb-3" />
                    <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {albums.map((album) => (
                  <Link
                    key={album.id}
                    href={`/gallery-kegiatan/${album.id}`}
                    className="group text-left rounded-2xl bg-white shadow-sm border border-gray-100 hover:border-teal-200 hover:shadow-lg transition-all duration-300 overflow-hidden block"
                  >
                    <div className="relative h-44 w-full bg-gradient-to-br from-teal-50 to-white">
                      {album.cover_url ? (
                        <Image
                          src={album.cover_url}
                          alt={album.title}
                          fill
                          className="object-cover"
                          sizes="(max-width:768px) 100vw, 33vw"
                          unoptimized
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-teal-600 font-semibold">
                          Tidak ada cover
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="p-4">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-800 line-clamp-1">
                        {album.title}
                      </h3>
                      <p className="text-sm text-gray-500 line-clamp-2 mt-1 min-h-[38px]">
                        {album.description || "Tidak ada deskripsi"}
                      </p>
                      <div className="mt-3 text-xs text-teal-700 font-semibold">
                        {album.photos_count ?? 0} foto
                      </div>
                    </div>
                  </Link>
                ))}
                {albums.length === 0 && !loadingAlbums && (
                  <div className="col-span-full text-center text-gray-500 py-8 border border-dashed border-gray-200 rounded-xl bg-white">
                    Belum ada album.
                  </div>
                )}
              </div>
            )}
          </section>
        </main>
        <FooterSection />
      </div>
    </>
  );
};

export default GalleryKegiatanPage;

