import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import {
  IconPuzzle,
  IconPalette,
  IconScissors,
  IconBook,
  IconTarget,
  IconCalculator,
  IconWorld,
  IconStar,
  IconDownload
} from '@tabler/icons-react';
import api from '../api/axios';
import endpoints from '../api/endpoints';
import { usePengaturanUmumContext } from '@/contexts/PengaturanUmumContext';

interface Perlombaan {
  id: number;
  jenis_perlombaan: string;
  id_jenjang: number;
  juknis_juklak: string;
  biaya_pendaftaran?: string | number;
  contact_person?: string;
  created_at: string;
  updated_at: string;
  juknis_juklak_url: string;
  thumbnail_url?: string;
  jenjang_pendidikan: {
    id: number;
    jenjang_pendidikan: string;
    created_at: string;
    updated_at: string;
  };
}

const AlAminGotTalent = () => {
  const { pengaturan } = usePengaturanUmumContext();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [perlombaanList, setPerlombaanList] = useState<Perlombaan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsLoaded(true);

    // Navbar scroll effect
    const handleScroll = () => {
      const navbar = document.getElementById('navbar');
      const scrolled = window.pageYOffset;

      if (scrolled > 50) {
        navbar?.classList.add('scrolled');
      } else {
        navbar?.classList.remove('scrolled');
      }

      const parallax = document.querySelector('.floating');
      if (parallax) {
        (parallax as HTMLElement).style.transform = `translateY(${scrolled * 0.3}px)`;
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch data perlombaan dari API
  useEffect(() => {
    const fetchPerlombaan = async () => {
      try {
        setLoading(true);
        const response = await api.get(endpoints.alamingottalent.getPerlombaan);

        if (response.data && Array.isArray(response.data)) {
          setPerlombaanList(response.data);
        } else if (response.data?.data && Array.isArray(response.data.data)) {
          setPerlombaanList(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching perlombaan:', error);
        // Tetap tampilkan array kosong jika error
        setPerlombaanList([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPerlombaan();
  }, []);

  // Helper function untuk mendapatkan icon berdasarkan jenis perlombaan
  const getIconByJenis = (jenis: string) => {
    const jenisLower = jenis.toLowerCase();
    if (jenisLower.includes('match') || jenisLower.includes('puzzle')) return IconPuzzle;
    if (jenisLower.includes('mewarnai') || jenisLower.includes('warna')) return IconPalette;
    if (jenisLower.includes('kolase') || jenisLower.includes('kolase')) return IconScissors;
    if (jenisLower.includes('mhq') || jenisLower.includes('hafalan')) return IconBook;
    if (jenisLower.includes('archery') || jenisLower.includes('panah')) return IconTarget;
    if (jenisLower.includes('matematika') || jenisLower.includes('math')) return IconCalculator;
    if (jenisLower.includes('inggris') || jenisLower.includes('english')) return IconWorld;
    return IconStar;
  };

  // Helper function untuk mendapatkan warna berdasarkan jenjang
  const getColorByJenjang = (jenjang: string) => {
    const jenjangUpper = jenjang.toUpperCase();
    if (jenjangUpper === 'KOBER') return { from: 'from-yellow-400', via: 'via-yellow-500', to: 'to-orange-500', bg: 'from-yellow-400', bgTo: 'to-yellow-600', text: 'text-yellow-900' };
    if (jenjangUpper === 'TK') return { from: 'from-green-400', via: 'via-green-500', to: 'to-emerald-500', bg: 'from-green-400', bgTo: 'to-green-600', text: 'text-green-900' };
    if (jenjangUpper === 'SD') return { from: 'from-orange-400', via: 'via-orange-500', to: 'to-amber-500', bg: 'from-orange-400', bgTo: 'to-orange-600', text: 'text-orange-900' };
    if (jenjangUpper === 'SMP') return { from: 'from-indigo-400', via: 'via-indigo-500', to: 'to-blue-500', bg: 'from-indigo-400', bgTo: 'to-indigo-600', text: 'text-indigo-900' };
    return { from: 'from-purple-400', via: 'via-purple-500', to: 'to-pink-500', bg: 'from-purple-400', bgTo: 'to-purple-600', text: 'text-purple-900' };
  };

  const formatCurrency = (value?: string | number) => {
    if (value === undefined || value === null) return '-';
    const numberValue = typeof value === 'string' ? parseFloat(value) : value;
    if (Number.isNaN(numberValue)) return value.toString();
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(numberValue);
  };

  // Helper function untuk download file
  const handleDownload = (url: string, filename: string) => {
    if (!url) {
      console.error('URL tidak tersedia');
      return;
    }

    try {
      // Buka di tab baru untuk download
      window.open(url, '_blank');
    } catch (error) {
      console.error('Error downloading file:', error);
      // Fallback: buat link dan klik
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || 'juknis-juklak.pdf';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <>
      <Head>
        <title>Al Amin Got Talent 2026 - Ajang Kompetisi Bergengsi</title>
        <meta name="description" content={`Ajang kompetisi Bergengsi yang diselenggarakan oleh ${pengaturan?.nama_sekolah || 'Pesantren Persatuan Islam 80 Al Amin'}`} />
        <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </Head>

      <div className="min-h-screen text-white relative" style={{
        fontFamily: "'Inter', sans-serif",
        background: "linear-gradient(135deg, #0066FF 0%, #0096FF 20%, #E60012 45%, #FF0000 70%, #E60012 85%, #0066FF 100%)",
        overflowX: "hidden",
        position: "relative"
      }}>
        {/* Animated Background Pattern */}
        <div className="fixed w-full h-full pointer-events-none z-0" style={{
          backgroundImage: `
            repeating-linear-gradient(0deg, transparent, transparent 35px, rgba(255,255,255,.03) 35px, rgba(255,255,255,.03) 36px),
            repeating-linear-gradient(90deg, transparent, transparent 35px, rgba(255,255,255,.03) 35px, rgba(255,255,255,.03) 36px)
          `,
          animation: 'patternMove 20s linear infinite'
        }}></div>

        {/* Animated Gradient Orbs */}
        <div className="fixed w-full h-full pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-48 h-48 md:w-72 md:h-72 rounded-full mix-blend-multiply filter blur-xl opacity-15 md:opacity-20 animate-blob" style={{ backgroundColor: '#E60012' }}></div>
          <div className="absolute top-40 right-10 w-48 h-48 md:w-72 md:h-72 rounded-full mix-blend-multiply filter blur-xl opacity-15 md:opacity-20 animate-blob animation-delay-2000" style={{ backgroundColor: '#0066FF' }}></div>
          <div className="absolute -bottom-8 left-1/2 w-48 h-48 md:w-72 md:h-72 rounded-full mix-blend-multiply filter blur-xl opacity-10 md:opacity-15 animate-blob animation-delay-4000" style={{ backgroundColor: '#FF0000' }}></div>
        </div>


        {/* Navigation */}
        <nav id="navbar" className="fixed w-full z-50 px-3 sm:px-4 md:px-8 py-3 md:py-4" style={{
          background: "transparent",
          backdropFilter: "none",
          transition: "all 0.3s ease",
          borderBottom: "4px solid transparent"
        }}>
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2 md:space-x-3">
              <img
                src="/assets/images/alamingottalent/logo.png"
                alt="Al Amin Got Talent Logo"
                className="w-12 h-12 sm:w-16 sm:h-16 md:w-32 md:h-32 transition-transform duration-300 hover:scale-110"
                style={{
                  filter: "drop-shadow(2px 2px 0 #000)"
                }}
              />
              <span className="pixel-text text-white text-xs sm:text-sm md:text-base hidden sm:block" style={{ textShadow: "2px 2px 0 #000" }}>AL AMIN GOT TALENT</span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-6 pixel-text text-xs">
              <a href="#" className="hover:text-yellow-300 transition transform hover:scale-110">HOME</a>
              <a href="#" className="text-yellow-300 transform hover:scale-110">PERLOMBAAN</a>
              <a href="#" className="hover:text-yellow-300 transition transform hover:scale-110">PESERTA</a>
              <Link href="/login-alamingottalent" className="hover:text-yellow-300 transition transform hover:scale-110">LOGIN</Link>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-white hover:text-yellow-300 transition p-2"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {isMobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center space-x-4">
              <Link href="/" className="text-white hover:text-yellow-300 transition transform hover:scale-105">
                ← Back
              </Link>
              <Link href="/pendaftaran-alamingottalent" className="btn-primary px-6 py-3 rounded text-white transform hover:scale-105 transition-all">
                Daftar
              </Link>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden absolute top-full left-0 w-full bg-black/95 backdrop-blur-md border-t-2 border-yellow-400 animate-slideDown max-h-[calc(100vh-80px)] overflow-y-auto">
              <div className="px-4 py-4 space-y-3">
                <a href="#" className="block text-white hover:text-yellow-300 transition pixel-text text-sm py-2 active:bg-white/10 rounded px-2">HOME</a>
                <a href="#" className="block text-yellow-300 pixel-text text-sm py-2 active:bg-white/10 rounded px-2">PERLOMBAAN</a>
                <a href="#" className="block text-white hover:text-yellow-300 transition pixel-text text-sm py-2 active:bg-white/10 rounded px-2">PESERTA</a>
                <Link href="/login-alamingottalent" className="block text-white hover:text-yellow-300 transition pixel-text text-sm py-2 active:bg-white/10 rounded px-2">LOGIN</Link>
                <div className="pt-3 border-t border-gray-600 space-y-3">
                  <Link href="/" className="block text-white hover:text-yellow-300 transition py-2 active:bg-white/10 rounded px-2">
                    ← Back to Home
                  </Link>
                  <Link href="/pendaftaran-alamingottalent" className="btn-primary w-full px-6 py-3 rounded text-white block text-center active:scale-95 transition-transform">
                    Daftar
                  </Link>
                </div>
              </div>
            </div>
          )}
        </nav>

        {/* Hero Section - Enhanced */}
        <section
          className="px-4 md:px-8 relative overflow-hidden z-10 hero-section-bg"
          style={{
            minHeight: "calc(100vh - 80px)",
            paddingTop: "100px",
            paddingBottom: "40px",
            display: "flex",
            alignItems: "center",
            isolation: "isolate"
          }}
        >

          {/* Mobile Red to Blue Gradient Overlay - Background Section */}
          <div className="absolute inset-0 z-0 md:hidden" style={{
            background: "linear-gradient(180deg, #FF0000 0%, #FF3333 25%, #FF0000 35%, #0066FF 70%, #0096FF 100%)",
            opacity: 0.7,
            mixBlendMode: 'normal'
          }}></div>

          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden z-0">
            <div className="absolute top-20 left-10 w-48 h-48 md:w-96 md:h-96 rounded-full blur-3xl animate-pulse opacity-30 md:opacity-100" style={{ backgroundColor: 'rgba(0, 102, 255, 0.3)' }}></div>
            <div className="absolute top-40 right-10 w-48 h-48 md:w-96 md:h-96 rounded-full blur-3xl animate-pulse opacity-30 md:opacity-100" style={{ backgroundColor: 'rgba(0, 150, 255, 0.25)', animationDelay: '0.5s' }}></div>
            <div className="absolute bottom-20 right-10 w-48 h-48 md:w-96 md:h-96 rounded-full blur-3xl animate-pulse opacity-40 md:opacity-100" style={{ backgroundColor: 'rgba(230, 0, 18, 0.35)', animationDelay: '1s' }}></div>
            {/* Additional Red Gradient for Mobile */}
            <div className="absolute top-1/2 left-0 w-full h-1/2 bg-gradient-to-b from-red-500/20 via-red-500/15 to-transparent md:hidden"></div>
            <div className="absolute bottom-0 right-0 w-64 h-64 md:w-96 md:h-96 rounded-full blur-3xl animate-pulse opacity-30 md:opacity-0" style={{ backgroundColor: 'rgba(230, 0, 18, 0.4)', animationDelay: '1.5s' }}></div>
          </div>

          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-8 md:gap-12 items-center relative z-10">
            {/* Left Content - Enhanced */}
            <div className="z-10 text-center md:text-left order-2 md:order-1 animate-fadeInUp">
              {/* Badge */}
              <div className="inline-block mb-4 px-4 py-2 bg-yellow-400/20 backdrop-blur-sm border-2 border-yellow-400 rounded-full">
                <span className="text-yellow-300 text-xs font-bold pixel-text">🎯 KOMPETISI BERGENGSI 2026</span>
              </div>

              <h1 className="hero-title text-2xl sm:text-3xl md:text-5xl lg:text-6xl mb-3 md:mb-6 text-white leading-tight px-2" style={{
                fontFamily: "'Press Start 2P', cursive",
                textShadow: "3px 3px 0px #000, 6px 6px 0px rgba(0,0,0,0.3)",
                lineHeight: "1.3",
                animation: 'fadeInUp 0.8s ease-out'
              }}>
                AL AMIN GOT TALENT
                <span className="gradient-text block mt-2 md:mt-4" style={{
                  background: "linear-gradient(135deg, #ffd700 0%, #ffed4e 50%, #ffaa00 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  textShadow: "none",
                  fontSize: "1.1em",
                  animation: 'glow 2s ease-in-out infinite alternate'
                }}>2026</span>
              </h1>

              <p className="text-sm sm:text-base md:text-xl text-white/90 mb-6 md:mb-10 leading-relaxed max-w-xl mx-auto md:mx-0 px-2" style={{
                textShadow: "2px 2px 4px rgba(0,0,0,0.3)"
              }}>
                Ajang kompetisi Bergengsi yang diselenggarakan oleh {pengaturan?.nama_sekolah || 'Pesantren Persatuan Islam 80 Al Amin'}.
                Temukan dan kembangkan bakat terbaikmu dalam berbagai bidang!
              </p>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6 md:mb-10 px-2">
                <div className="bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-lg p-3 md:p-4 text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-yellow-300 mb-1">10+</div>
                  <div className="text-xs text-white/80">Perlombaan</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-lg p-3 md:p-4 text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-yellow-300 mb-1">4</div>
                  <div className="text-xs text-white/80">Jenjang</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-lg p-3 md:p-4 text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-yellow-300 mb-1">2026</div>
                  <div className="text-xs text-white/80">Tahun</div>
                </div>
              </div>

              {/* CTA Buttons - Enhanced */}
              <div className="flex flex-col sm:flex-row gap-3 md:gap-6 justify-center md:justify-start px-2">
                <Link
                  href="/pendaftaran-alamingottalent"
                  className="btn-red px-6 sm:px-8 md:px-10 py-3 md:py-5 rounded text-white text-xs sm:text-sm md:text-base font-bold transform hover:scale-105 active:scale-95 transition-all shadow-2xl group text-center"
                >
                  <span className="flex items-center justify-center gap-2">
                    <span>SIGN UP</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </span>
                </Link>
                <button className="btn-secondary px-6 sm:px-8 md:px-10 py-3 md:py-5 rounded text-white text-xs sm:text-sm md:text-base font-bold transform hover:scale-105 active:scale-95 transition-all shadow-2xl group">
                  <span className="flex items-center justify-center gap-2">
                    <span>SIGN IN</span>
                    <span className="group-hover:translate-x-1 transition-transform">▶</span>
                  </span>
                </button>
              </div>
            </div>

            {/* Right Image - Hero Image Enhanced */}
            <div className="relative order-1 md:order-2 animate-fadeInRight">
              <div className="hero-image-container relative">
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-blue-400/20 rounded-full blur-3xl animate-pulse"></div>

                <img
                  src="/assets/images/alamingottalent/hero1.png"
                  alt="Al Amin Got Talent 2026"
                  className="hero-main-image floating w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg mx-auto relative z-10"
                  style={{
                    maxWidth: "100%",
                    height: "auto",
                    filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.3))",
                    animation: 'float 3s ease-in-out infinite'
                  }}
                />

                {/* Decorative Elements */}
                <div className="absolute -top-2 -right-2 md:-top-4 md:-right-4 w-10 h-10 md:w-16 md:h-16 bg-yellow-400 rounded-full border-2 md:border-4 border-black items-center justify-center animate-bounce hidden sm:flex" style={{ animationDelay: '0.5s' }}>
                  <span className="text-lg md:text-2xl">⭐</span>
                </div>
                <div className="absolute -bottom-2 -left-2 md:-bottom-4 md:-left-4 w-8 h-8 md:w-12 md:h-12 bg-red-500 rounded-full border-2 md:border-4 border-black items-center justify-center animate-bounce hidden sm:flex" style={{ animationDelay: '1s' }}>
                  <span className="text-sm md:text-xl">🎯</span>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-4 sm:bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce hidden sm:block">
            <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-white/50 rounded-full mt-2 animate-scroll"></div>
            </div>
          </div>
        </section>

        {/* Tournaments Section - Enhanced */}
        <section className="px-4 md:px-8 pb-12 md:pb-20 pt-8 md:pt-16 relative z-20" style={{
          isolation: "isolate"
        }}>
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8 md:mb-12 px-2">
              <h2 className="hero-title text-xl sm:text-2xl md:text-3xl lg:text-4xl mb-3 md:mb-4 text-white" style={{
                fontFamily: "'Press Start 2P', cursive",
                textShadow: "3px 3px 0px #000, 5px 5px 0px rgba(0,0,0,0.3)",
                lineHeight: "1.4"
              }}>DAFTAR PERLOMBAAN</h2>
              <p className="text-white/80 text-sm sm:text-base md:text-lg max-w-2xl mx-auto px-2">
                Pilih perlombaan yang sesuai dengan minat dan bakatmu. Setiap perlombaan menawarkan pengalaman unik!
              </p>
            </div>

            {/* Tournament Cards Grid - Modern Design */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
              {loading ? (
                <div className="col-span-full text-center py-12">
                  <p className="text-white text-lg">Memuat data perlombaan...</p>
                </div>
              ) : perlombaanList.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <p className="text-white text-lg">Tidak ada data perlombaan tersedia.</p>
                </div>
              ) : (
                perlombaanList.map((perlombaan) => {
                  const IconComponent = getIconByJenis(perlombaan.jenis_perlombaan);
                  const colors = getColorByJenjang(perlombaan.jenjang_pendidikan.jenjang_pendidikan);
                  const jenjang = perlombaan.jenjang_pendidikan.jenjang_pendidikan;

                  return (
                    <div key={perlombaan.id} className="w-full group">
                      <div className="relative h-full bg-white rounded-xl md:rounded-2xl overflow-hidden transform transition-all duration-500 group-hover:-translate-y-2 active:scale-95" style={{
                        border: "3px solid #000",
                        boxShadow: "0 6px 0 #000, 0 8px 16px rgba(0,0,0,0.12)"
                      }}>
                        {/* Image Header */}
                        <div className="relative h-36 sm:h-40 md:h-48 overflow-hidden">
                          <div className={`absolute inset-0 bg-gradient-to-br ${colors.from} ${colors.via} ${colors.to}`}></div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                          {perlombaan.thumbnail_url ? (
                            <img
                              src={perlombaan.thumbnail_url}
                              alt={perlombaan.jenis_perlombaan}
                              className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500"
                              onError={(e) => {
                                // Fallback ke placeholder jika gambar gagal load
                                const target = e.target as HTMLImageElement;
                                target.src = `https://placehold.co/400x200/ffffff/000000/png?text=${encodeURIComponent(perlombaan.jenis_perlombaan.toUpperCase())}`;
                              }}
                            />
                          ) : (
                            <img
                              src={`https://placehold.co/400x200/ffffff/000000/png?text=${encodeURIComponent(perlombaan.jenis_perlombaan.toUpperCase())}`}
                              alt={perlombaan.jenis_perlombaan}
                              className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500"
                            />
                          )}
                          {/* Star Badge */}
                          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 sm:w-10 sm:h-10 bg-yellow-400 rounded-full border-2 sm:border-3 border-black flex items-center justify-center z-20 shadow-lg group-hover:scale-110 transition-transform duration-300" style={{ borderWidth: '3px' }}>
                            <IconStar className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-900" fill="currentColor" />
                          </div>
                          {/* Level Badge */}
                          <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 z-20">
                            <span className="bg-white/95 backdrop-blur-sm px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-black text-xs font-bold border-2 sm:border-3 border-black shadow-md" style={{ borderWidth: '3px' }}>
                              {jenjang}
                            </span>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-4 sm:p-5 md:p-6 bg-white">
                          <div className="flex items-start gap-3 sm:gap-4 mb-3 sm:mb-4">
                            <div className={`w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br ${colors.bg} ${colors.bgTo} rounded-xl border-3 border-black flex items-center justify-center shadow-lg flex-shrink-0 group-hover:scale-110 transition-transform duration-300`} style={{ borderWidth: '3px' }}>
                              <IconComponent className={`w-6 h-6 sm:w-7 sm:h-7 ${colors.text}`} strokeWidth={2.5} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-black mb-1" style={{
                                fontFamily: "'Press Start 2P', cursive",
                                fontSize: '0.65rem',
                                lineHeight: '1.4',
                                minHeight: '2.2rem',
                                display: 'flex',
                                alignItems: 'center'
                              }}>{perlombaan.jenis_perlombaan.toUpperCase()}</h3>
                              <p className="text-xs text-gray-500 mt-1 font-medium">{jenjang} Competition</p>
                            </div>
                          </div>
                          <div className="pt-3 sm:pt-4 border-t-2 border-gray-100 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-gray-500 text-xs font-semibold uppercase tracking-wide">Level</span>
                              <span className={`bg-gradient-to-r ${colors.bg} ${colors.bgTo} text-black px-2 sm:px-3 py-1 rounded-lg text-xs font-bold border-2 border-black whitespace-nowrap`}>
                                {jenjang}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-gray-500 text-xs font-semibold uppercase tracking-wide">Biaya</span>
                              <span className={`text-xs font-bold px-2 sm:px-3 py-1 rounded-lg border whitespace-nowrap ${(perlombaan.biaya_pendaftaran === 0 || perlombaan.biaya_pendaftaran === '0' || !perlombaan.biaya_pendaftaran)
                                  ? 'text-green-600 bg-green-50 border-green-200'
                                  : 'text-emerald-600 bg-emerald-50 border-emerald-200'
                                }`}>
                                {(perlombaan.biaya_pendaftaran === 0 || perlombaan.biaya_pendaftaran === '0' || !perlombaan.biaya_pendaftaran)
                                  ? 'Gratis'
                                  : formatCurrency(perlombaan.biaya_pendaftaran)
                                }
                              </span>
                            </div>
                            {perlombaan.contact_person && (
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-gray-500 text-xs font-semibold uppercase tracking-wide">CP</span>
                                <a
                                  href={`tel:${perlombaan.contact_person}`}
                                  className="text-xs font-bold text-blue-600 hover:text-blue-700 underline-offset-2"
                                >
                                  {perlombaan.contact_person}
                                </a>
                              </div>
                            )}
                            <button
                              onClick={() => {
                                if (perlombaan.juknis_juklak_url) {
                                  handleDownload(perlombaan.juknis_juklak_url, `juknis-${perlombaan.jenis_perlombaan.replace(/\s+/g, '-')}.pdf`);
                                } else if (perlombaan.juknis_juklak) {
                                  // Jika hanya ada path, coba buat URL lengkap dari base URL API
                                  const baseUrl = api.defaults.baseURL || 'https://siprenpas.my.id/api';
                                  const storageUrl = baseUrl.replace('/api', '') + '/storage/' + perlombaan.juknis_juklak;
                                  handleDownload(storageUrl, `juknis-${perlombaan.jenis_perlombaan.replace(/\s+/g, '-')}.pdf`);
                                } else {
                                  alert('File juknis juklak belum tersedia');
                                }
                              }}
                              disabled={!perlombaan.juknis_juklak_url && !perlombaan.juknis_juklak}
                              className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-bold border-3 border-black transition-all transform hover:scale-105 active:scale-95 shadow-lg ${perlombaan.juknis_juklak_url || perlombaan.juknis_juklak
                                ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white cursor-pointer'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-60'
                                }`}
                              style={{
                                boxShadow: perlombaan.juknis_juklak_url || perlombaan.juknis_juklak
                                  ? "0 4px 0 #1e40af, 0 6px 12px rgba(0,0,0,0.15)"
                                  : "0 2px 0 #9ca3af",
                                borderWidth: '3px',
                                fontFamily: "'Press Start 2P', cursive",
                                fontSize: '0.6rem',
                                letterSpacing: '0.5px'
                              }}
                            >
                              <IconDownload className="w-4 h-4" strokeWidth={2.5} />
                              <span>DOWNLOAD JUKNIS</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* CTA Section - New */}
        <section className="px-4 md:px-8 py-12 md:py-16 lg:py-24 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="bg-white rounded-xl md:rounded-2xl p-6 sm:p-8 md:p-12 relative overflow-hidden" style={{
              border: "4px solid #000",
              boxShadow: "0 8px 0 #000, 0 12px 24px rgba(0,0,0,0.3)"
            }}>
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 via-yellow-500 to-orange-500 opacity-90"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-blue-500/20 animate-pulse"></div>
              <div className="relative z-10">
                <h2 className="hero-title text-lg sm:text-xl md:text-2xl lg:text-3xl mb-3 md:mb-4 text-black px-2" style={{
                  fontFamily: "'Press Start 2P', cursive",
                  textShadow: "2px 2px 0px #fff, 4px 4px 0px rgba(0,0,0,0.3)",
                  lineHeight: "1.4"
                }}>
                  SIAP UNTUK BERKOMPETISI?
                </h2>
                <p className="text-gray-900 text-sm sm:text-base md:text-lg mb-6 md:mb-8 max-w-2xl mx-auto font-semibold px-4" style={{
                  textShadow: "1px 1px 2px rgba(255,255,255,0.8)"
                }}>
                  Daftar sekarang dan jadilah bagian dari ajang kompetisi Bergengsi  tahun 2026!
                </p>
                <Link
                  href="/pendaftaran-alamingottalent"
                  className="px-6 sm:px-8 md:px-10 py-3 md:py-5 rounded text-white text-xs sm:text-sm md:text-base lg:text-lg font-bold transform hover:scale-105 active:scale-95 transition-all shadow-2xl inline-block"
                  style={{
                    background: "linear-gradient(180deg, #E60012 0%, #FF0000 100%)",
                    border: "3px solid #000",
                    boxShadow: "0 6px 0 #8b0000, 0 8px 16px rgba(0,0,0,0.4)",
                    fontFamily: "'Press Start 2P', cursive"
                  }}
                >
                  DAFTAR SEKARANG →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Footer Section */}
        <footer className="relative z-10" style={{
          background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
          borderTop: "4px solid #000"
        }}>
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 lg:py-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {/* Logo & Description */}
              <div className="sm:col-span-2 md:col-span-2">
                <div className="flex items-center space-x-2 md:space-x-3 mb-3 md:mb-4">
                  <img
                    src="/assets/images/alamingottalent/logo.png"
                    alt="Al Amin Got Talent Logo"
                    className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16"
                    style={{
                      filter: "drop-shadow(2px 2px 0 #000)"
                    }}
                  />
                  <span className="pixel-text text-white text-xs sm:text-sm md:text-lg" style={{ textShadow: "2px 2px 0 #000" }}>
                    AL AMIN GOT TALENT
                  </span>
                </div>
                <p className="text-gray-300 text-xs sm:text-sm mb-3 md:mb-4 leading-relaxed">
                  Ajang kompetisi Bergengsi yang diselenggarakan {pengaturan?.nama_sekolah || 'Pesantren Persatuan Islam 80 Al Amin'}.
                  Temukan bakat terbaik dalam berbagai bidang seni, olahraga, dan akademik.
                </p>
                <div className="flex space-x-2 sm:space-x-3 md:space-x-4">
                  <div className="social-icon w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center cursor-pointer transform hover:scale-110 active:scale-95 transition-all">
                    <span className="text-xs sm:text-sm md:text-lg">📘</span>
                  </div>
                  <div className="social-icon w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center cursor-pointer transform hover:scale-110 active:scale-95 transition-all">
                    <span className="text-xs sm:text-sm md:text-lg">📷</span>
                  </div>
                  <div className="social-icon w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center cursor-pointer transform hover:scale-110 active:scale-95 transition-all">
                    <span className="text-xs sm:text-sm md:text-lg">🐦</span>
                  </div>
                  <div className="social-icon w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center cursor-pointer transform hover:scale-110 active:scale-95 transition-all">
                    <span className="text-xs sm:text-sm md:text-lg">📺</span>
                  </div>
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="pixel-text text-white text-sm mb-4" style={{ textShadow: "2px 2px 0 #000" }}>
                  MENU CEPAT
                </h3>
                <ul className="space-y-2">
                  <li><a href="#" className="text-gray-300 hover:text-yellow-300 transition text-sm">Beranda</a></li>
                  <li><a href="#" className="text-gray-300 hover:text-yellow-300 transition text-sm">Daftar Perlombaan</a></li>
                  <li><a href="#" className="text-gray-300 hover:text-yellow-300 transition text-sm">Peserta</a></li>
                  <li><a href="#" className="text-gray-300 hover:text-yellow-300 transition text-sm">Jadwal</a></li>
                  <li><a href="#" className="text-gray-300 hover:text-yellow-300 transition text-sm">Hasil</a></li>
                </ul>
              </div>

              {/* Contact Info */}
              <div>
                <h3 className="pixel-text text-white text-sm mb-4" style={{ textShadow: "2px 2px 0 #000" }}>
                  KONTAK
                </h3>
                <div className="space-y-2 text-sm text-gray-300">
                  <div className="flex items-center space-x-2">
                    <span>📍</span>
                    <span>Sindangkasih - Ciamis</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span>📞</span>
                    <span>+62 123 456 789</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span>✉️</span>
                    <span>info@alamingottalent.com</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span>🌐</span>
                    <span>www.alamingottalent.com</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="border-t border-gray-600 mt-6 md:mt-8 pt-6 md:pt-8">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex flex-col sm:flex-row items-center sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full border border-black"></div>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full border border-black"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full border border-black"></div>
                  </div>
                  <span className="text-gray-400 text-xs text-center sm:text-left">
                    © 2026 Al Amin Got Talent. All rights reserved.
                  </span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-gray-400 text-xs">Powered by</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-blue-700 rounded border border-black flex items-center justify-center">
                      <span className="text-xs text-white">⚡</span>
                    </div>
                    <span className="text-yellow-300 text-xs font-bold">Next.js</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 via-yellow-400 to-green-500"></div>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
        </footer>

        {/* Custom Styles */}
        <style jsx>{`
          .hero-section-bg::before {
            content: '';
            position: absolute;
            inset: 0;
            top: 0;
            background-image: url(/assets/images/alamingottalent/bg.jpg);
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            opacity: 0.2;
            mix-blend-mode: overlay;
            pointer-events: none;
            z-index: 0;
          }
          
          .hero-title {
            font-family: 'Press Start 2P', cursive;
            text-shadow: 4px 4px 0px #000, 6px 6px 0px rgba(0,0,0,0.3);
            line-height: 1.4;
          }
          
          .gradient-text {
            background: linear-gradient(135deg, #ffd700 0%, #ffed4e 50%, #ffaa00 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            text-shadow: none;
          }
          
          .btn-primary {
            background: linear-gradient(180deg, #ff3b3b 0%, #c71f1f 100%);
            border: 4px solid #000;
            box-shadow: 0 8px 0 #8b0000, 0 10px 20px rgba(0,0,0,0.5);
            transition: all 0.1s ease;
            font-family: 'Press Start 2P', cursive;
            font-size: 12px;
          }
          
          .btn-primary:hover {
            transform: translateY(2px) scale(1.05);
            box-shadow: 0 6px 0 #8b0000, 0 8px 15px rgba(0,0,0,0.5);
          }
          
          .btn-primary:active {
            transform: translateY(4px) scale(1.02);
            box-shadow: 0 4px 0 #8b0000, 0 6px 10px rgba(0,0,0,0.5);
          }
          
          .btn-secondary {
            background: linear-gradient(180deg, #4ade80 0%, #22c55e 100%);
            border: 4px solid #000;
            box-shadow: 0 8px 0 #166534, 0 10px 20px rgba(0,0,0,0.5);
            transition: all 0.1s ease;
            font-family: 'Press Start 2P', cursive;
            font-size: 12px;
          }
          
          .btn-secondary:hover {
            transform: translateY(2px) scale(1.05);
            box-shadow: 0 6px 0 #166534, 0 8px 15px rgba(0,0,0,0.5);
          }
          
          .btn-secondary:active {
            transform: translateY(4px) scale(1.02);
            box-shadow: 0 4px 0 #166534, 0 6px 10px rgba(0,0,0,0.5);
          }
          
          .tournament-card {
            background: linear-gradient(180deg, #fff 0%, #f0f0f0 100%);
            border: 4px solid #000;
            box-shadow: 0 8px 0 #000, 0 10px 30px rgba(0,0,0,0.4);
            transition: all 0.3s ease;
          }
          
          .tournament-card:hover {
            transform: translateY(-8px) scale(1.02);
            box-shadow: 0 16px 0 #000, 0 18px 40px rgba(0,0,0,0.5);
          }
          
          .feature-card {
            transition: all 0.3s ease;
          }
          
          .feature-card:hover {
            background: rgba(255,255,255,0.15) !important;
            border-color: rgba(255,255,255,0.4) !important;
          }
          
          .social-icon {
            background: linear-gradient(180deg, #ffd700 0%, #ffed4e 100%);
            border: 3px solid #000;
            box-shadow: 0 4px 0 #000;
            transition: all 0.1s ease;
          }
          
          .social-icon:hover {
            transform: translateY(2px) scale(1.1);
            box-shadow: 0 2px 0 #000;
          }
          
          .floating {
            animation: floating 3s ease-in-out infinite;
          }
          
          @keyframes floating {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(2deg); }
          }
          
          @keyframes glow {
            0% { filter: drop-shadow(0 0 5px rgba(255, 215, 0, 0.5)); }
            100% { filter: drop-shadow(0 0 20px rgba(255, 215, 0, 0.8)); }
          }
          
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes fadeInRight {
            from {
              opacity: 0;
              transform: translateX(30px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
          
          @keyframes slideDown {
            from {
              opacity: 0;
              transform: translateY(-20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes patternMove {
            0% { background-position: 0 0; }
            100% { background-position: 35px 35px; }
          }
          
          @keyframes blob {
            0%, 100% {
              transform: translate(0px, 0px) scale(1);
            }
            33% {
              transform: translate(30px, -50px) scale(1.1);
            }
            66% {
              transform: translate(-20px, 20px) scale(0.9);
            }
          }
          
          @keyframes scroll {
            0% {
              transform: translateY(0);
              opacity: 1;
            }
            100% {
              transform: translateY(10px);
              opacity: 0;
            }
          }
          
          .animate-fadeInUp {
            animation: fadeInUp 0.8s ease-out;
          }
          
          .animate-fadeInRight {
            animation: fadeInRight 0.8s ease-out 0.2s both;
          }
          
          .animate-slideDown {
            animation: slideDown 0.3s ease-out;
          }
          
          .animate-blob {
            animation: blob 7s infinite;
          }
          
          .animation-delay-2000 {
            animation-delay: 2s;
          }
          
          .animation-delay-4000 {
            animation-delay: 4s;
          }
          
          .animate-scroll {
            animation: scroll 1.5s infinite;
          }
          
          .coin-spin {
            animation: coin-spin 1.5s linear infinite;
          }
          
          @keyframes coin-spin {
            0%, 100% { transform: rotateY(0deg); }
            50% { transform: rotateY(180deg); }
          }
          
          .game-badge {
            background: linear-gradient(180deg, #ff3b3b 0%, #c71f1f 100%);
            border: 3px solid #000;
            font-family: 'Press Start 2P', cursive;
            font-size: 10px;
            box-shadow: 0 4px 0 #8b0000;
          }
          
          nav.scrolled {
            background: linear-gradient(180deg, #ff3b3b 0%, #c71f1f 100%) !important;
            backdrop-filter: blur(10px);
            border-bottom: none !important;
            box-shadow: 0 8px 20px rgba(0,0,0,0.5) !important;
          }
          
          .region-badge {
            background: linear-gradient(180deg, #60a5fa 0%, #3b82f6 100%);
            color: #fff;
            border: 3px solid #000;
            font-weight: bold;
            box-shadow: 0 3px 0 #1e40af;
          }
          
          .pixel-text {
            font-family: 'Press Start 2P', cursive;
            font-size: 14px;
          }
          
          .cloud {
            background: #fff;
            border: 4px solid #000;
            border-radius: 50px;
            width: 120px;
            height: 50px;
            position: absolute;
            box-shadow: 0 4px 0 #000;
          }
          
          .cloud::before,
          .cloud::after {
            content: '';
            position: absolute;
            background: #fff;
            border: 4px solid #000;
            border-radius: 50%;
          }
          
          .cloud::before {
            width: 50px;
            height: 50px;
            top: -25px;
            left: 10px;
          }
          
          .cloud::after {
            width: 60px;
            height: 60px;
            top: -30px;
            right: 15px;
          }
          
          .star-coin {
            background: linear-gradient(135deg, #ffd700 0%, #ffed4e 50%, #ffd700 100%);
            border: 4px solid #000;
            box-shadow: 0 4px 0 #000, inset 0 0 20px rgba(255,255,255,0.5);
          }
          
           @keyframes float-cloud {
             0% { transform: translateX(0); }
             100% { transform: translateX(50px); }
           }
        `}</style>
      </div>
    </>
  );
};

export default AlAminGotTalent;

