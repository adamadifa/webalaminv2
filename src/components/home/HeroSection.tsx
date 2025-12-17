import ArrowRightIcon from "./ArrowRightIcon";
import PlayIcon from "./Playicon";
import Image from "next/image";

import { Book, Monitor, Edit, Award } from "react-feather";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import api from "@/api/axios";
import endpoints from "@/api/endpoints";
import type { PilarPendidikan, PilarPendidikanResponse } from "@/api/types";
import { usePengaturanUmumContext } from "@/contexts/PengaturanUmumContext";

interface HeroSectionProps {
    namaSekolah?: string;
    alamatSekolah?: string;
}

const HeroSection = ({ namaSekolah, alamatSekolah }: HeroSectionProps) => {
    const { pengaturan } = usePengaturanUmumContext();
    const [pilar, setPilar] = useState<PilarPendidikan[]>([]);

    // Fallback pilar jika API gagal
    const fallbackPilar: PilarPendidikan[] = useMemo(
        () => [
            { id: 1, nama_pilar: "Tauhidullah" },
            { id: 2, nama_pilar: "Leadership" },
            { id: 3, nama_pilar: "Kemandirian" },
            { id: 4, nama_pilar: "Rahmatan lil'alamiin" },
        ],
        []
    );

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const res = await api.get<PilarPendidikanResponse>(endpoints.publicPilarPendidikan.getAll);
                if (!mounted) return;
                const list = Array.isArray(res.data)
                    ? res.data
                    : Array.isArray(res.data?.data)
                        ? res.data.data
                        : [];
                // urutkan, tampilkan semua pilar
                const sorted = (list || []).sort((a, b) => (a.urutan || 0) - (b.urutan || 0));
                setPilar(sorted.length ? sorted : fallbackPilar);
            } catch (err) {
                console.error("Gagal mengambil pilar pendidikan:", err);
                if (!mounted) return;
                setPilar(fallbackPilar);
            }
        })();
        return () => {
            mounted = false;
        };
    }, [fallbackPilar]);

    const badges = useMemo(() => {
        const icons = [Book, Monitor, Edit, Award];
        const colorClasses = [
            { bg: "bg-teal-400", text: "text-teal-700" },
            { bg: "bg-yellow-300", text: "text-yellow-700" },
            { bg: "bg-yellow-300", text: "text-yellow-700" },
            { bg: "bg-teal-400", text: "text-teal-700" },
        ];

        const base = pilar.length ? pilar : fallbackPilar;
        return base.map((item, idx) => ({
            ...item,
            Icon: icons[idx % icons.length],
            color: colorClasses[idx % colorClasses.length],
        }));
    }, [pilar, fallbackPilar]);
    return (
        <div className="relative dotted-background">
            <div className="container mx-auto px-6 lg:px-12 pt-28">
                <main className="relative grid grid-cols-1 md:grid-cols-12 items-end pt-8 md:pt-12 pb-10 md:pb-32 z-10 gap-y-8 md:gap-x-8">
                    {/* Gambar Kiri MOBILE */}
                    <div className="block md:hidden mb-0 pb-2 overflow-visible">
                        <div className="relative flex justify-center items-center">
                            {/* Gradient background */}
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-80 h-80 bg-gradient-to-b from-teal-200/60 via-white/80 to-white/0 rounded-full blur-2xl z-0"></div>
                            {/* Label animasi sekeliling gambar */}
                            {badges.map((badge, idx) => {
                                const positionClasses = [
                                    "absolute -top-2 left-4 z-20 animate-float-y",
                                    "absolute top-6 right-2 z-20 animate-float-x",
                                    "absolute left-2 bottom-20 z-20 float-y-delay",
                                    "absolute right-4 bottom-16 z-20 float-x-delay",
                                ];
                                const Icon = badge.Icon;
                                const color = badge.color;
                                return (
                                    <div key={badge.id || idx} className={`flex items-center gap-2 ${positionClasses[idx % positionClasses.length]}`}>
                                        <div className={`${color.bg} p-2 rounded-full shadow-lg`}>
                                            <Icon size={16} className="text-white" />
                                </div>
                                        <span className={`bg-white/90 ${color.text} text-xs font-semibold px-2 py-1 rounded shadow-md`}>
                                            {badge.nama_pilar}
                                </span>
                            </div>
                                );
                            })}
                            {/* Gambar utama */}
                            <Image
                                src={pengaturan?.model_1 || "/assets/images/model1.png"}
                                alt="Pria sedang menggunakan ponsel"
                                width={320}
                                height={320}
                                className="relative z-10 w-full max-w-sm mx-auto object-contain max-h-[320px] shadow-lg shadow-teal-100/30 mb-0"
                                style={{ background: "transparent" }}
                                unoptimized={pengaturan?.model_1 ? true : false}
                            />
                        </div>
                    </div>
                    {/* Gambar Kiri DESKTOP */}
                    <div className="col-span-3 hidden md:flex justify-center">
                        <div className="relative">
                            {/* Icon edukasi bertebangan di sekitar gambar */}
                            {badges.map((badge, idx) => {
                                const positionClasses = [
                                    "absolute -top-4 left-0 float-y z-10",
                                    "absolute top-4 right-0 float-x z-10",
                                    "absolute left-0 bottom-20 float-y-delay z-10",
                                    "absolute right-4 bottom-16 float-x-delay z-10",
                                ];
                                const Icon = badge.Icon;
                                const color = badge.color;
                                return (
                                    <div key={badge.id || idx} className={`flex items-center gap-2 ${positionClasses[idx % positionClasses.length]}`}>
                                        <div className={`${color.bg} p-2 rounded-full shadow-lg`}>
                                            <Icon size={16} className="text-white" />
                                </div>
                                        <span className={`bg-white/90 ${color.text} text-xs font-semibold px-2 py-1 rounded shadow-md`}>
                                            {badge.nama_pilar}
                                </span>
                            </div>
                                );
                            })}
                            <Image
                                src={pengaturan?.model_1 || "/assets/images/model1.png"}
                                alt="Pria sedang menggunakan ponsel"
                                width={400}
                                height={400}
                                className="h-40 md:h-[400px] w-auto mx-auto object-contain"
                                unoptimized={pengaturan?.model_1 ? true : false}
                            />
                        </div>
                    </div>

                    {/* Teks Tengah */}
                    <div className="col-span-1 md:col-span-6 flex flex-col justify-end items-center text-center px-2 md:px-0">
                        <h2 className="text-2xl sm:text-3xl md:text-5xl md:text-6xl font-extrabold text-teal-800 leading-[1] mt-0">
                            <span style={{ fontFamily: "Poppins, sans-serif" }}>
                                {namaSekolah || "Pesantren Persatuan Islam 80 Al Amin"}
                            </span>
                        </h2>
                        <p className="mt-0 text-gray-500 max-w-lg mx-auto">
                            {alamatSekolah || "Sindangkasih - Ciamis"}
                        </p>
                        <div className="flex justify-center items-center space-x-4 mt-4 mb-6 mb-8">
                            <Link
                                href="/register"
                                className="bg-teal-600 text-white font-semibold px-6 py-3 rounded-lg flex items-center space-x-2 hover:bg-teal-700 transition-transform hover:scale-105"
                            >
                                <span>Daftar Sekarang</span>
                                <ArrowRightIcon />
                            </Link>
                            <button className="flex items-center space-x-2 text-teal-700 font-semibold">
                                <PlayIcon />
                                <span>Play video</span>
                            </button>
                        </div>
                    </div>

                    {/* Gambar Kanan */}
                    <div className="col-span-3 hidden md:flex justify-center">
                        <div className="relative">
                            <div className="ripple-anim absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"></div>
                            {/* Badge 88% Lulusan Diterima di Kampus Favorite */}
                            <div className="absolute top-1/2 right-[-40px] md:right-[-80px] -translate-y-1/2 flex flex-col items-end z-20 animate-float-badge">
                                <div className="bg-gradient-to-br from-white via-slate-100 to-teal-500 rounded-2xl px-5 py-3 shadow-2xl flex items-center space-x-3 border border-white/70 backdrop-blur-md">
                                    <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
                                        <circle cx="12" cy="12" r="12" fill="#38b2ac" />
                                        <path
                                            d="M9.5 13.5l2 2 3-4"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                    <div>
                                        <div className="text-sm md:text-base font-semibold text-gray-700 leading-tight">
                                            Ayo Bergabung
                                            <br className="hidden md:block" /> Bersama kami !
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <Image
                                src={pengaturan?.model_2 || "/assets/images/model2.png"}
                                alt="Santri laki-laki"
                                width={400}
                                height={400}
                                className="h-40 md:h-[400px] w-auto mx-auto object-contain"
                                unoptimized={pengaturan?.model_2 ? true : false}
                            />
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default HeroSection;
