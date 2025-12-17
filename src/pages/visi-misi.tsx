import Head from 'next/head';
import { useEffect, useState } from 'react';
import Header from "../components/layouts/Header";
import FooterSection from "../components/layouts/FooterSection";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import { usePengaturanUmumContext } from "@/contexts/PengaturanUmumContext";

interface VisiData {
    id: number;
    deskripsi: string;
    created_at: string;
    updated_at: string;
}

interface MisiItem {
    id: number;
    judul: string;
    deskripsi: string;
    created_at: string;
    updated_at: string;
}

interface VisiMisiData {
    status: string;
    visi: VisiData | null;
    misi: MisiItem[];
    misi_count: number;
}

export default function VisiMisi() {
    const { pengaturan } = usePengaturanUmumContext();
    const [data, setData] = useState<VisiMisiData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setLoading(true);
        setError(null);

        api.get(endpoints.publicVisiMisi.getVisiMisi)
            .then(res => {
                if (res.data?.status === "success") {
                    setData(res.data);
                } else if (res.data) {
                    // Jika data langsung di response.data
                    setData(res.data);
                } else {
                    setError("Data visi misi tidak ditemukan.");
                }
                setLoading(false);
            })
            .catch(err => {
                // Handle 404 dengan graceful, tidak perlu log error
                if (err.response?.status === 404) {
                    setError("Data visi misi tidak ditemukan.");
                    setLoading(false);
                    return;
                }
                
                // Log error hanya untuk error selain 404
                if (err.response?.status !== 404) {
                    console.error('Error fetching visi misi:', err);
                }
                
                setError("Gagal memuat data visi misi.");
                setLoading(false);
            });
    }, []);

    // Helper untuk render konten dengan line breaks
    const renderContent = (content: string | undefined) => {
        if (!content) return null;
        return content.split('\n').map((line, index) => (
            <p key={index} className={index > 0 ? 'mt-4' : ''}>
                {line}
            </p>
        ));
    };

    return (
        <>
            <Head>
                <title>Visi & Misi | {pengaturan?.nama_sekolah || 'Pesantren Persis 80 Al Amin'}</title>
                <meta name="description" content={`Visi dan Misi ${pengaturan?.nama_sekolah || 'Pesantren Persatuan Islam 80 Al Amin'}`} />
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
                                Visi & Misi
                            </h1>
                            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                                Pedoman dan arah tujuan {pengaturan?.nama_sekolah || 'Pesantren Persatuan Islam 80 Al Amin'} dalam mencetak generasi yang berakhlak mulia, cerdas, dan berprestasi
                            </p>
                            {error && (
                                <div className="mt-4 bg-red-50 border border-red-200 text-red-800 px-4 py-2 rounded-lg text-sm max-w-2xl mx-auto">
                                    {error}
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Section Visi Misi */}
                <section className="relative pt-4 pb-12 z-10">
                    <div className="container mx-auto px-6 lg:px-12">
                        {loading ? (
                            <div className="text-center py-20">
                                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
                                <p className="mt-4 text-gray-600">Memuat data...</p>
                            </div>
                        ) : error ? (
                            <div className="text-center py-20">
                                <p className="text-gray-600 text-lg">{error}</p>
                            </div>
                        ) : (
                            <div className="max-w-4xl mx-auto space-y-8">
                                {/* Visi */}
                                <div className="bg-white rounded-xl shadow-lg p-8 md:p-10 border border-gray-100">
                                    <div className="flex items-center mb-6">
                                        <div className="w-2 h-12 bg-gradient-to-b from-teal-500 to-teal-600 rounded-full mr-4"></div>
                                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
                                            Visi
                                        </h2>
                                    </div>
                                    <div className="text-gray-700 text-lg leading-relaxed">
                                        {data?.visi?.deskripsi ? (
                                            renderContent(data.visi.deskripsi)
                                        ) : (
                                            <p className="text-gray-500 italic">Data visi belum tersedia.</p>
                                        )}
                                    </div>
                                </div>

                                {/* Misi */}
                                <div className="bg-white rounded-xl shadow-lg p-8 md:p-10 border border-gray-100">
                                    <div className="flex items-center mb-6">
                                        <div className="w-2 h-12 bg-gradient-to-b from-teal-500 to-teal-600 rounded-full mr-4"></div>
                                        <div className="flex-1">
                                            <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
                                                Misi
                                            </h2>
                                            {data?.misi_count && (
                                                <p className="text-gray-500 text-sm mt-1">
                                                    {data.misi_count} {data.misi_count === 1 ? 'poin misi' : 'poin misi'}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-6">
                                        {data?.misi && data.misi.length > 0 ? (
                                            data.misi.map((item, index) => (
                                                <div key={item.id || index} className="border-l-4 border-teal-500 pl-6 py-4 bg-teal-50 rounded-r-lg">
                                                    <h3 className="text-xl font-bold text-teal-700 mb-2">
                                                        {item.judul}
                                                    </h3>
                                                    <div className="text-gray-700 leading-relaxed">
                                                        {renderContent(item.deskripsi)}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-gray-500 italic">Data misi belum tersedia.</p>
                                        )}
                                    </div>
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

