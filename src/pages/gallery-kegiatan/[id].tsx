import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import api from "@/api/axios";
import endpoints from "@/api/endpoints";
import Header from "@/components/layouts/Header";
import FooterSection from "@/components/layouts/FooterSection";
import { usePengaturanUmumContext } from "@/contexts/PengaturanUmumContext";
import type { GalleryAlbumDetail } from "@/api/types";

const GalleryAlbumDetailPage = () => {
  const router = useRouter();
  const { pengaturan } = usePengaturanUmumContext();
  const { id } = router.query;

  const [album, setAlbum] = useState<GalleryAlbumDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await api.get<GalleryAlbumDetail>(
          endpoints.publicGallery.getAlbumDetail(id as string)
        );
        setAlbum(res.data);
        setError(null);
      } catch (err: any) {
        console.error("Gagal mengambil detail album:", err);
        setError("Gagal memuat detail album. Coba lagi nanti.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  const pageTitle = album?.title || "Detail Album";

  return (
    <>
      <Head>
        <title>
          {pageTitle} | {pengaturan?.nama_sekolah || "Pesantren Persis 80 Al Amin"}
        </title>
        <meta
          name="description"
          content="Detail album galeri kegiatan beserta foto-fotonya."
        />
      </Head>
      <div className="min-h-screen bg-gradient-to-b from-[#f0f5ff] to-white font-sans">
        <div className="absolute top-0 left-0 w-[240px] h-[240px] bg-gradient-to-tr from-teal-200 via-teal-100 to-white opacity-30 blur-3xl" />
        <div className="absolute bottom-10 right-0 w-[240px] h-[240px] bg-gradient-to-tr from-teal-200 via-teal-100 to-white opacity-20 blur-3xl" />
        <Header />
        <main className="container mx-auto px-6 lg:px-12 pt-28 pb-16 relative">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs font-semibold text-teal-700 uppercase tracking-[0.08em]">
                Dokumentasi
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800 mt-1">
                {pageTitle}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {album?.description || "Dokumentasi foto kegiatan."}
              </p>
            </div>
            <Link
              href="/gallery-kegiatan"
              className="inline-flex items-center gap-2 text-sm text-teal-700 font-semibold hover:text-teal-800"
            >
              ← Kembali ke daftar album
            </Link>
          </div>

          {error && (
            <div className="mb-6 rounded-lg bg-rose-50 text-rose-700 px-4 py-3 border border-rose-100">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-6">
              <div className="h-5 w-44 bg-gray-200 rounded mb-3 animate-pulse" />
              <div className="h-4 w-64 bg-gray-200 rounded mb-6 animate-pulse" />
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {[...Array(8)].map((_, idx) => (
                  <div key={idx} className="h-32 bg-gray-200 rounded-xl animate-pulse" />
                ))}
              </div>
            </div>
          ) : album ? (
            <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {album.photos?.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative h-36 rounded-xl overflow-hidden bg-gradient-to-br from-teal-50 to-white border border-gray-100"
                  >
                    {photo.url ? (
                      <Image
                        src={photo.url}
                        alt={photo.title || album.title}
                        fill
                        className="object-cover"
                        sizes="(max-width:768px) 50vw, 25vw"
                        unoptimized
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                        Tidak ada foto
                      </div>
                    )}
                    {photo.title && (
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent text-white text-xs px-2 py-1 line-clamp-1">
                        {photo.title}
                      </div>
                    )}
                  </div>
                ))}
                {(!album.photos || album.photos.length === 0) && (
                  <div className="col-span-full text-center text-gray-500 py-6 border border-dashed border-gray-200 rounded-xl">
                    Belum ada foto pada album ini.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-dashed border-gray-200 p-6 text-center text-gray-500">
              Album tidak ditemukan.
            </div>
          )}
        </main>
        <FooterSection />
      </div>
    </>
  );
};

export default GalleryAlbumDetailPage;









