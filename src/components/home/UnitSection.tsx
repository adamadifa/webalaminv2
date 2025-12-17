import Image from "next/image";
import { useState, useEffect } from "react";
import { usePengaturanUmumContext } from "@/contexts/PengaturanUmumContext";
import api from "@/api/axios";
import endpoints from "@/api/endpoints";
import type { Unit } from "@/api/types";

// Fallback categories jika API gagal
const fallbackCategories = [
    {
        kode_unit: "U01",
        nama_unit: "TK",
        logo: "/assets/images/logo/tk.png",
        keterangan: "TK Calisa Rabbani",
        status: 1
    },
    {
        kode_unit: "U02",
        nama_unit: "SDIT",
        logo: "/assets/images/logo/sdit.png",
        keterangan: "SDIT Al Amin",
        status: 1
    },
    {
        kode_unit: "U03",
        nama_unit: "MDU",
        logo: "/assets/images/logo/mdu.png",
        keterangan: "Madrasah Diniyah Ula",
        status: 1
    },
    {
        kode_unit: "U04",
        nama_unit: "MTS",
        logo: "/assets/images/logo/mts.png",
        keterangan: "Madrasah Tsanawiyah",
        status: 1
    },
    {
        kode_unit: "U05",
        nama_unit: "MA",
        logo: "/assets/images/logo/ma.png",
        keterangan: "Madrasah Aliyah",
        status: 1
    },
];


const UnitSection = () => {
    const { pengaturan } = usePengaturanUmumContext();
    const [units, setUnits] = useState<Unit[]>(fallbackCategories);
    const [loading, setLoading] = useState(true);
    const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

    useEffect(() => {
        let isMounted = true;

        (async () => {
            try {
                const res = await api.get<Unit[]>(endpoints.unit.list);
                if (isMounted && Array.isArray(res.data)) {
                    // Filter hanya unit dengan status: 1
                    const activeUnits = res.data.filter(unit => unit.status === 1);
                    setUnits(activeUnits.length > 0 ? activeUnits : fallbackCategories);
                }
            } catch (error) {
                console.warn('Error fetching units:', error);
                // Gunakan fallback jika API gagal
                if (isMounted) {
                    setUnits(fallbackCategories);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        })();

        return () => { isMounted = false; };
    }, []);
    return (
        <section className="bg-gradient-to-br from-white via-gray-50 to-blue-50 pt-8 sm:pt-12 md:pt-16 lg:pt-24 pb-8 sm:pb-12 relative overflow-hidden">
            {/* Background decorations */}
            <div className="absolute top-0 right-0 w-32 h-32 sm:w-40 sm:h-40 bg-gradient-to-br from-teal-200 to-blue-300 rounded-full opacity-20 animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br from-yellow-200 to-orange-300 rounded-full opacity-20 animate-pulse delay-1000"></div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-12 text-center relative z-10">
                {/* Header */}
                <div className="mb-8 sm:mb-12">
                    <div className="inline-block bg-gradient-to-r from-teal-500 to-blue-600 text-white px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-semibold mb-3 sm:mb-4 shadow-lg">
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                            </svg>
                            <span>JENJANG PENDIDIKAN</span>
                        </div>
                    </div>
                    <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 leading-tight sm:leading-snug mb-2 sm:mb-3">
                        Program Pendidikan
                    </h2>
                    <p className="text-gray-600 text-xs sm:text-sm max-w-2xl mx-auto">
                        Berbagai jenjang pendidikan yang tersedia di {pengaturan?.nama_sekolah || 'Pesantren Persatuan Islam 80 Al Amin'}
                    </p>
                </div>

                {/* Units Grid */}
                {loading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
                        {[...Array(5)].map((_, index) => (
                            <div
                                key={index}
                                className="p-3 sm:p-4 md:p-5 rounded-xl bg-white/80 backdrop-blur-sm border border-white/50 shadow-md animate-pulse"
                            >
                                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-gray-200 mx-auto mb-2 sm:mb-3"></div>
                                <div className="h-3 sm:h-4 bg-gray-200 rounded mb-1"></div>
                                <div className="h-2 bg-gray-200 rounded"></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
                        {units.map((unit, index) => (
                            <div
                                key={unit.kode_unit}
                                className="p-3 sm:p-4 md:p-5 rounded-xl bg-white/80 backdrop-blur-sm text-gray-800 border border-white/50 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col items-center group relative overflow-hidden"
                            >
                                {/* Background gradient on hover - konsisten dengan tema teal */}
                                <div className="absolute inset-0 bg-gradient-to-br from-teal-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                                {/* Unit icon atau fallback circle */}
                                <div className="relative flex items-center justify-center mb-2 sm:mb-3">
                                    {unit.logo && !brokenLogos[unit.kode_unit] ? (
                                        <Image
                                            src={unit.logo}
                                            alt={unit.keterangan || unit.nama_unit}
                                            width={60}
                                            height={60}
                                            className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 object-contain"
                                            unoptimized
                                            onError={() => {
                                                setBrokenLogos(prev => ({
                                                    ...prev,
                                                    [unit.kode_unit]: true
                                                }));
                                            }}
                                        />
                                    ) : (
                                        <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full bg-teal-500 text-white font-bold flex items-center justify-center text-[10px] sm:text-xs md:text-sm text-center px-1 shadow-inner">
                                            {unit.nama_unit}
                                        </div>
                                    )}
                                </div>

                                {/* Unit info */}
                                <div className="relative z-10 text-center">
                                    <h4 className="font-bold text-xs sm:text-sm md:text-base text-gray-800 group-hover:text-teal-700 transition-colors duration-300 leading-tight mb-1">
                                        {unit.keterangan || unit.nama_unit}
                                    </h4>
                                    <p className="text-xs text-gray-500 leading-relaxed">
                                        {unit.nama_unit}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}


            </div>
        </section>
    )
}

export default UnitSection
