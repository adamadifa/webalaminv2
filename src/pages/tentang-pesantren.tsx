import Head from 'next/head';
import { useEffect, useState } from 'react';
import Header from "../components/layouts/Header";
import FooterSection from "../components/layouts/FooterSection";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import { usePengaturanUmumContext } from "@/contexts/PengaturanUmumContext";

interface PageData {
    id: number;
    title: string;
    slug: string;
    content: string;
    created_at: string;
    updated_at: string;
}

interface PageResponse {
    success: boolean;
    message: string;
    data: PageData | null;
}

export default function TentangPesantren() {
    const { pengaturan } = usePengaturanUmumContext();
    const [data, setData] = useState<PageData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        setLoading(true);
        setError(null);
        setNotFound(false);

        api.get(endpoints.publicPages.getTentangPesantren)
            .then(res => {
                if (res.data?.success && res.data?.data) {
                    setData(res.data.data);
                    setNotFound(false);
                } else if (res.data?.success === false || !res.data?.data) {
                    setNotFound(true);
                    setError("Halaman tidak ditemukan.");
                } else {
                    setError("Data halaman tidak tersedia.");
                }
                setLoading(false);
            })
            .catch(err => {
                // Handle 404 dengan graceful, tidak perlu log error
                if (err.response?.status === 404 || err.code === 'ERR_BAD_REQUEST') {
                    setNotFound(true);
                    setError("Halaman tidak ditemukan.");
                    setLoading(false);
                    return;
                }
                
                // Log error hanya untuk error selain 404
                if (err.response?.status !== 404) {
                    console.error('Error fetching tentang pesantren:', err);
                }
                
                setError("Gagal memuat data halaman.");
                setLoading(false);
            });
    }, []);

    return (
        <>
            <Head>
                <title>Tentang Pesantren | {pengaturan?.nama_sekolah || 'Pesantren Persis 80 Al Amin'}</title>
                <meta name="description" content={`Tentang ${pengaturan?.nama_sekolah || 'Pesantren Persatuan Islam 80 Al Amin'}`} />
            </Head>
            {/* Latar belakang utama dengan gradasi warna menyeluruh */}
            <div className="relative bg-gradient-to-b from-[#f0f5ff] to-white min-h-screen font-sans">
                {/* Aurora Gradient Background */}
                <div className="absolute top-0 left-0 w-[300px] h-[300px] bg-gradient-to-tr from-teal-500 via-teal-300 to-teal-200 opacity-35 rounded-full blur-3xl z-0" />
                <div className="absolute top-[40%] left-0 w-[250px] h-[250px] bg-gradient-to-tr from-teal-200 via-teal-100 to-yellow-100 opacity-15 rounded-full blur-2xl z-0" />
                <div className="absolute bottom-0 right-0 w-[280px] h-[280px] bg-gradient-to-tr from-teal-400 via-teal-300 to-teal-200 opacity-30 rounded-full blur-3xl z-0" />

                <Header />

                {/* Hero Section */}
                <section className="relative pt-32 pb-6 z-10">
                    <div className="container mx-auto px-6 lg:px-12">
                        <div className="text-center mb-6">
                            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
                                Tentang Pesantren
                            </h1>
                            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                                Mengenal lebih dekat {pengaturan?.nama_sekolah || 'Pesantren Persatuan Islam 80 Al Amin'}
                            </p>
                            {error && !notFound && (
                                <div className="mt-4 bg-red-50 border border-red-200 text-red-800 px-4 py-2 rounded-lg text-sm max-w-2xl mx-auto">
                                    {error}
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Section Content */}
                <section className="relative pt-4 pb-12 z-10">
                    <div className="container mx-auto px-6 lg:px-12">
                        {loading ? (
                            <div className="text-center py-20">
                                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
                                <p className="mt-4 text-gray-600">Memuat data...</p>
                            </div>
                        ) : notFound ? (
                            <div className="max-w-4xl mx-auto">
                                <div className="bg-white rounded-xl shadow-lg p-8 md:p-10 border border-gray-100 text-center">
                                    <div className="mb-6">
                                        <svg className="mx-auto h-24 w-24 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <h2 className="text-3xl font-bold text-gray-800 mb-4">
                                        Halaman Tidak Ditemukan
                                    </h2>
                                    <p className="text-gray-600 mb-6">
                                        Maaf, halaman tentang pesantren belum tersedia saat ini. Silakan kembali lagi nanti.
                                    </p>
                                    <a
                                        href="/"
                                        className="inline-block bg-teal-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-teal-700 transition-colors"
                                    >
                                        Kembali ke Beranda
                                    </a>
                                </div>
                            </div>
                        ) : error ? (
                            <div className="max-w-4xl mx-auto">
                                <div className="bg-white rounded-xl shadow-lg p-8 md:p-10 border border-red-200 text-center">
                                    <div className="mb-6">
                                        <svg className="mx-auto h-24 w-24 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <h2 className="text-3xl font-bold text-gray-800 mb-4">
                                        Terjadi Kesalahan
                                    </h2>
                                    <p className="text-gray-600 mb-6">
                                        {error}
                                    </p>
                                    <a
                                        href="/"
                                        className="inline-block bg-teal-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-teal-700 transition-colors"
                                    >
                                        Kembali ke Beranda
                                    </a>
                                </div>
                            </div>
                        ) : data ? (
                            <div className="max-w-4xl mx-auto">
                                <div className="bg-white rounded-xl shadow-lg p-8 md:p-10 border border-gray-100">
                                    <div className="flex items-center mb-6">
                                        <div className="w-2 h-12 bg-gradient-to-b from-teal-500 to-teal-600 rounded-full mr-4"></div>
                                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
                                            {data.title}
                                        </h2>
                                    </div>
                                    <div 
                                        className="text-gray-700 text-lg leading-relaxed prose prose-lg max-w-none prose-headings:text-gray-800 prose-a:text-teal-600 prose-strong:text-gray-800"
                                        dangerouslySetInnerHTML={{ __html: data.content }}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="max-w-4xl mx-auto">
                                <div className="bg-white rounded-xl shadow-lg p-8 md:p-10 border border-gray-100 text-center">
                                    <p className="text-gray-500 italic text-lg">Data halaman belum tersedia.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* Footer */}
                <FooterSection />
            </div>
        </>
    );
}

