import Head from 'next/head';
import { useEffect, useState } from 'react';
import Header from "../components/layouts/Header";
import FooterSection from "../components/layouts/FooterSection";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import Image from 'next/image';
import { usePengaturanUmumContext } from "@/contexts/PengaturanUmumContext";

// Interface untuk data dari API
interface KaryawanData {
    npp: string;
    nama: string;
    jabatan: string;
    nama_unit: string;
    foto: string;
}

// Interface untuk data yang ditampilkan
interface PersonData {
    id: string;
    nama: string;
    npp: string;
    jabatan: string;
    tipe: "Guru" | "Tenaga Kependidikan";
    nama_unit: string;
    foto: string;
}

// Data dummy sebagai fallback jika API gagal
const dummyGuruTendik: PersonData[] = [
    {
        id: "1",
        nama: "Dr. Ahmad Hidayat, S.Pd., M.Pd.",
        npp: "K001",
        jabatan: "Kepala Sekolah",
        tipe: "Guru",
        nama_unit: "SMA",
        foto: "/assets/images/guru/default.jpg"
    },
    {
        id: "2",
        nama: "Drs. Muhammad Faisal, M.Pd.",
        npp: "K002",
        jabatan: "Wakil Kepala Sekolah",
        tipe: "Guru",
        nama_unit: "SMA",
        foto: "/assets/images/guru/default.jpg"
    },
];

// Fungsi helper untuk menentukan tipe berdasarkan jabatan
const getTipeFromJabatan = (jabatan: string): "Guru" | "Tenaga Kependidikan" => {
    const jabatanLower = jabatan.toLowerCase();
    // Jika jabatan mengandung "staff", "tata usaha", "perpustakaan", "keuangan", "kebersihan", "IT", dll -> Tendik
    if (
        jabatanLower.includes('staff') ||
        jabatanLower.includes('tata usaha') ||
        jabatanLower.includes('administrasi') ||
        jabatanLower.includes('keuangan') ||
        jabatanLower.includes('kebersihan') ||
        jabatanLower.includes('it') ||
        jabatanLower.includes('teknologi informasi')
    ) {
        return "Tenaga Kependidikan";
    }
    // Default adalah Guru
    return "Guru";
};

export default function GuruTendik() {
    const { pengaturan } = usePengaturanUmumContext();
    const [karyawan, setKaryawan] = useState<PersonData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setLoading(true);
        setError(null);

        api.get(endpoints.publicKaryawan.getAktif)
            .then(res => {
                if (res.data?.success && Array.isArray(res.data?.data)) {
                    // Mapping data dari API ke format yang ditampilkan
                    const mappedData: PersonData[] = res.data.data.map((item: KaryawanData, index: number) => ({
                        id: item.npp || `karyawan-${index}`,
                        nama: item.nama || "-",
                        npp: item.npp || "-",
                        jabatan: item.jabatan || "-",
                        tipe: getTipeFromJabatan(item.jabatan || ""),
                        nama_unit: item.nama_unit || "-",
                        foto: item.foto || "",
                    }));
                    setKaryawan(mappedData);
                } else {
                    // Jika response tidak sesuai format, gunakan dummy data
                    setKaryawan(dummyGuruTendik);
                }
                setLoading(false);
            })
            .catch(err => {
                console.error('Error fetching karyawan:', err);
                // Fallback ke dummy data jika API gagal
                setKaryawan(dummyGuruTendik);
                setError("Gagal memuat data dari server. Menampilkan data dummy.");
                setLoading(false);
            });
    }, []);

    // Fungsi untuk mendapatkan inisial dari nama
    const getInitials = (name: string) => {
        if (!name) return "?";
        const parts = name.trim().split(" ");
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + (parts[1][0] || "")).toUpperCase();
    };

    // Fungsi untuk mengelompokkan data berdasarkan nama_unit
    const groupByUnit = (data: PersonData[]) => {
        const grouped: { [key: string]: PersonData[] } = {};
        data.forEach((person) => {
            const unit = person.nama_unit || "Lainnya";
            if (!grouped[unit]) {
                grouped[unit] = [];
            }
            grouped[unit].push(person);
        });
        return grouped;
    };

    // Urutan unit yang diinginkan (case-insensitive matching)
    const unitOrder = ["Pesantren", "TK", "SDIT", "MDU", "MTs", "MA"];

    // Fungsi untuk mengurutkan unit sesuai urutan yang ditentukan (case-insensitive)
    const sortUnits = (units: string[]): string[] => {
        const ordered: string[] = [];
        const unordered: string[] = [];
        const usedUnits = new Set<string>();

        // Fungsi helper untuk case-insensitive comparison
        const normalizeUnit = (unit: string) => unit.toLowerCase().trim();

        // Urutkan unit yang ada dalam urutan yang ditentukan (case-insensitive)
        unitOrder.forEach(orderedUnit => {
            const normalizedOrdered = normalizeUnit(orderedUnit);
            const matchedUnit = units.find(unit => normalizeUnit(unit) === normalizedOrdered);
            if (matchedUnit) {
                ordered.push(matchedUnit);
                usedUnits.add(matchedUnit);
            }
        });

        // Tambahkan unit lain yang tidak ada dalam urutan
        units.forEach(unit => {
            if (!usedUnits.has(unit)) {
                unordered.push(unit);
            }
        });

        // Urutkan unit yang tidak ada dalam urutan secara alfabetis
        unordered.sort();

        return [...ordered, ...unordered];
    };

    // Fungsi untuk mengurutkan karyawan berdasarkan jabatan (Pimpinan Pesantren di urutan pertama)
    const sortByJabatan = (data: PersonData[]): PersonData[] => {
        const sorted = [...data].sort((a, b) => {
            const jabatanA = (a.jabatan || "").toLowerCase().trim();
            const jabatanB = (b.jabatan || "").toLowerCase().trim();

            // Pimpinan Pesantren selalu di urutan pertama
            const isPimpinanA = jabatanA.includes('pimpinan pesantren');
            const isPimpinanB = jabatanB.includes('pimpinan pesantren');

            if (isPimpinanA && !isPimpinanB) return -1;
            if (!isPimpinanA && isPimpinanB) return 1;

            // Jika keduanya sama-sama Pimpinan Pesantren atau bukan, urutkan secara alfabetis
            return jabatanA.localeCompare(jabatanB);
        });
        return sorted;
    };

    // Memisahkan Pimpinan Pesantren dari karyawan lain
    const pimpinanPesantren = karyawan.filter(person => {
        const jabatan = (person.jabatan || "").toLowerCase().trim();
        return jabatan.includes('pimpinan pesantren');
    });

    // Karyawan selain Pimpinan Pesantren
    const karyawanLain = karyawan.filter(person => {
        const jabatan = (person.jabatan || "").toLowerCase().trim();
        return !jabatan.includes('pimpinan pesantren');
    });

    // Mengelompokkan karyawan (selain Pimpinan Pesantren) berdasarkan unit dan mengurutkannya
    const groupedKaryawanRaw = groupByUnit(karyawanLain);
    const groupedKaryawan: { [key: string]: PersonData[] } = {};

    // Mengurutkan karyawan dalam setiap unit
    Object.keys(groupedKaryawanRaw).forEach(unit => {
        groupedKaryawan[unit] = sortByJabatan(groupedKaryawanRaw[unit]);
    });

    const unitNames = sortUnits(Object.keys(groupedKaryawan));

    return (
        <>
            <Head>
                <title>Guru & Tendik | {pengaturan?.nama_sekolah || 'Pesantren Persis 80 Al Amin'}</title>
                <meta name="description" content={`Daftar Guru dan Tenaga Kependidikan ${pengaturan?.nama_sekolah || 'Pesantren Persatuan Islam 80 Al Amin'}`} />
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
                                Guru & Tenaga Kependidikan
                            </h1>
                            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                                Kenali para pendidik dan tenaga kependidikan yang berdedikasi tinggi dalam mengembangkan potensi siswa di {pengaturan?.nama_sekolah || 'Pesantren Persatuan Islam 80 Al Amin'}
                            </p>
                            {error && (
                                <div className="mt-4 bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-2 rounded-lg text-sm max-w-2xl mx-auto">
                                    {error}
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Section Pimpinan Pesantren - Terpisah di Tengah Atas dengan Desain Khusus */}
                {!loading && pimpinanPesantren.length > 0 && (
                    <section className="relative pt-4 pb-6 z-10">
                        <div className="container mx-auto px-6 lg:px-12">
                            <div className="mb-6 text-center">
                                <h2 className="text-3xl font-bold text-gray-800 mb-2">
                                    Pimpinan Pesantren
                                </h2>
                                <p className="text-gray-600 text-sm">
                                    {pimpinanPesantren.length} {pimpinanPesantren.length === 1 ? 'pimpinan' : 'pimpinan'}
                                </p>
                            </div>
                            {/* Grid Pimpinan Pesantren - Tengah dengan Desain Khusus */}
                            <div className="flex justify-center items-center">
                                <div className="grid grid-cols-1 gap-6 w-full max-w-sm">
                                    {pimpinanPesantren.map((person) => (
                                        <div
                                            key={person.id}
                                            className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border-2 border-teal-300 relative group mx-auto w-full"
                                        >
                                            {/* Badge Khusus Pimpinan Pesantren */}
                                            <div className="absolute top-4 right-4 z-10">
                                                <div className="bg-gradient-to-r from-teal-600 to-teal-700 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg border-2 border-white">
                                                    PIMPINAN
                                                </div>
                                            </div>

                                            {/* Background dengan gradient khusus */}
                                            <div className="relative h-64 bg-gradient-to-br from-teal-500 via-teal-400 to-teal-300 flex items-center justify-center overflow-hidden">
                                                {/* Dekorasi background */}
                                                <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
                                                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>

                                                {person.foto && person.foto !== "" ? (
                                                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-2xl relative z-10 transform group-hover:scale-105 transition-transform duration-300">
                                                        <Image
                                                            src={person.foto}
                                                            alt={person.nama}
                                                            width={128}
                                                            height={128}
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => {
                                                                const target = e.target as HTMLImageElement;
                                                                target.style.display = 'none';
                                                                const parent = target.parentElement;
                                                                if (parent) {
                                                                    parent.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-teal-600 to-teal-700 text-white text-4xl font-bold">${getInitials(person.nama)}</div>`;
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="w-32 h-32 rounded-full flex items-center justify-center text-white text-4xl font-bold bg-gradient-to-br from-teal-600 to-teal-700 shadow-2xl border-4 border-white relative z-10 transform group-hover:scale-105 transition-transform duration-300">
                                                        {getInitials(person.nama)}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="p-6 bg-gradient-to-b from-white to-teal-50">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h3 className="text-lg font-bold text-gray-800 group-hover:text-teal-700 transition-colors">{person.nama}</h3>
                                                    <span className="text-xs px-2 py-1 rounded-full font-semibold bg-teal-100 text-teal-700 border border-teal-200">
                                                        {person.tipe === "Guru" ? "Guru" : "Tendik"}
                                                    </span>
                                                </div>
                                                <p className="text-base font-bold text-teal-700 mb-3 border-b border-teal-200 pb-2">
                                                    {person.jabatan}
                                                </p>
                                                <div className="space-y-2 text-sm text-gray-600">
                                                    <p><span className="font-semibold">NPP:</span> {person.npp}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* Section Guru & Tenaga Kependidikan - Dikelompokkan berdasarkan Unit */}
                <section className="relative pt-4 pb-12 z-10">
                    <div className="container mx-auto px-6 lg:px-12">
                        {loading ? (
                            <div className="text-center py-20">
                                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
                                <p className="mt-4 text-gray-600">Memuat data...</p>
                            </div>
                        ) : karyawan.length === 0 ? (
                            <div className="text-center py-20">
                                <p className="text-gray-600 text-lg">Tidak ada data karyawan yang ditemukan.</p>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {unitNames.map((unitName) => (
                                    <div key={unitName} className="mb-8">
                                        {/* Header Unit */}
                                        <div className="mb-4 pb-3 border-b-2 border-teal-200">
                                            <h2 className="text-3xl font-bold text-gray-800">
                                                {unitName}
                                            </h2>
                                            <p className="text-gray-600 text-sm mt-1">
                                                {groupedKaryawan[unitName].length} {groupedKaryawan[unitName].length === 1 ? 'karyawan' : 'karyawan'}
                                            </p>
                                        </div>
                                        {/* Grid Karyawan per Unit */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                            {groupedKaryawan[unitName].map((person) => (
                                                <div
                                                    key={person.id}
                                                    className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
                                                >
                                                    <div className={`relative h-64 bg-gradient-to-br flex items-center justify-center ${person.tipe === "Guru"
                                                        ? "from-teal-50 to-teal-100"
                                                        : "from-blue-50 to-blue-100"
                                                        }`}>
                                                        {person.foto && person.foto !== "" ? (
                                                            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
                                                                <Image
                                                                    src={person.foto}
                                                                    alt={person.nama}
                                                                    width={128}
                                                                    height={128}
                                                                    className="w-full h-full object-cover"
                                                                    onError={(e) => {
                                                                        // Fallback ke inisial jika gambar gagal dimuat
                                                                        const target = e.target as HTMLImageElement;
                                                                        target.style.display = 'none';
                                                                        const parent = target.parentElement;
                                                                        if (parent) {
                                                                            parent.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-teal-600 text-white text-4xl font-bold">${getInitials(person.nama)}</div>`;
                                                                        }
                                                                    }}
                                                                />
                                                            </div>
                                                        ) : (
                                                            <div className={`w-32 h-32 rounded-full flex items-center justify-center text-white text-4xl font-bold ${person.tipe === "Guru"
                                                                ? "bg-teal-600"
                                                                : "bg-blue-600"
                                                                }`}>
                                                                {getInitials(person.nama)}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="p-6">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <h3 className="text-lg font-bold text-gray-800">{person.nama}</h3>
                                                            <span className={`text-xs px-2 py-1 rounded-full font-semibold ${person.tipe === "Guru"
                                                                ? "bg-teal-100 text-teal-700"
                                                                : "bg-blue-100 text-blue-700"
                                                                }`}>
                                                                {person.tipe === "Guru" ? "Guru" : "Tendik"}
                                                            </span>
                                                        </div>
                                                        <p className={`text-sm font-semibold mb-3 ${person.tipe === "Guru" ? "text-teal-600" : "text-blue-600"
                                                            }`}>
                                                            {person.jabatan}
                                                        </p>
                                                        <div className="space-y-2 text-sm text-gray-600">
                                                            <p><span className="font-semibold">NPP:</span> {person.npp}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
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

