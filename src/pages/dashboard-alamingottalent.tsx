import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { User, LogOut, Award, MapPin, Mail, Phone, BookOpen, AlertCircle, DollarSign } from 'react-feather';
import api from '../api/axios';
import endpoints from '../api/endpoints';

interface UserData {
    id?: number;
    nama_lengkap?: string;
    email?: string;
    no_hp?: string;
    asal_sekolah?: string;
    alamat_sekolah?: string;
    alamat_rumah?: string;
    jenjang_pendidikan?: {
        id: number;
        jenjang_pendidikan: string;
    };
    perlombaan?: Array<{
        id: number;
        jenis_perlombaan: string;
        biaya_pendaftaran?: string | number;
        contact_person?: string;
        jenjang_pendidikan: {
            id: number;
            jenjang_pendidikan: string;
        };
    }>;
}

const DashboardAlAminGotTalent = () => {
    const router = useRouter();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [userData, setUserData] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);
    const [isClient, setIsClient] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState<any>(null);

    useEffect(() => {
        setIsClient(true);

        // Check authentication and fetch user data
        const fetchPaymentStatus = async (token: string) => {
            try {
                const paymentResponse = await api.get(endpoints.alamingottalent.getKonfirmasiPembayaran, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (paymentResponse.data?.success && paymentResponse.data?.data) {
                    setPaymentStatus(paymentResponse.data.data);
                } else {
                    setPaymentStatus(null);
                }
            } catch (error: any) {
                if (error.response?.status === 404) {
                    setPaymentStatus(null);
                } else if (error.response?.status === 401) {
                    router.push('/login-alamingottalent');
                } else {
                    console.error('Error fetching payment status:', error);
                }
            }
        };

        const fetchUserData = async () => {
            if (typeof window !== 'undefined') {
                const token = localStorage.getItem('token');

                if (!token) {
                    router.push('/login-alamingottalent');
                    return;
                }

                try {
                    // Fetch data user dari API
                    const endpoint = endpoints.alamingottalent.getProfile;

                    console.log('=== Dashboard API Request ===');
                    console.log('Token exists:', !!token);
                    console.log('Token value:', token ? token.substring(0, 20) + '...' : 'null');
                    console.log('Endpoint path:', endpoint);
                    console.log('API baseURL:', api.defaults.baseURL);
                    console.log('Full URL will be:', `${api.defaults.baseURL}${endpoint}`);
                    console.log('============================');

                    const response = await api.get(endpoint, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });

                    console.log('API Response:', response.data);

                    if (response.data?.success && response.data?.data) {
                        setUserData(response.data.data);
                        // Update localStorage dengan data terbaru
                        localStorage.setItem('user', JSON.stringify(response.data.data));
                        await fetchPaymentStatus(token);
                    } else {
                        // Fallback ke localStorage jika API tidak mengembalikan data
                        const user = localStorage.getItem('user');
                        if (user) {
                            try {
                                const parsedUser = JSON.parse(user);
                                setUserData(parsedUser);
                                if (token) {
                                    await fetchPaymentStatus(token);
                                }
                            } catch (error) {
                                console.error('Error parsing user data:', error);
                            }
                        }
                    }
                } catch (error: any) {
                    console.error('=== Dashboard API Error ===');
                    console.error('Error:', error);
                    console.error('Error response:', error.response);
                    console.error('Error status:', error.response?.status);
                    console.error('Error data:', error.response?.data);
                    console.error('Request URL:', error.config?.url);
                    console.error('Request baseURL:', error.config?.baseURL);
                    console.error('Full Request URL:', error.config ? `${error.config.baseURL}${error.config.url}` : 'N/A');
                    console.error('Request headers:', error.config?.headers);
                    console.error('==========================');

                    // Jika 401 (Unauthorized), redirect ke login
                    if (error.response?.status === 401) {
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        router.push('/login-alamingottalent');
                        return;
                    }

                    // Fallback ke localStorage jika API error
                    const user = localStorage.getItem('user');
                    if (user) {
                        try {
                            const parsedUser = JSON.parse(user);
                            setUserData(parsedUser);
                            if (token) {
                                await fetchPaymentStatus(token);
                            }
                        } catch (parseError) {
                            console.error('Error parsing user data:', parseError);
                            router.push('/login-alamingottalent');
                        }
                    } else {
                        router.push('/login-alamingottalent');
                    }
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchUserData();
    }, [router]);

    useEffect(() => {
        // Navbar scroll effect
        const handleScroll = () => {
            const navbar = document.getElementById('navbar');
            const scrolled = window.pageYOffset;

            if (scrolled > 50) {
                navbar?.classList.add('scrolled');
            } else {
                navbar?.classList.remove('scrolled');
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login-alamingottalent');
    };

    const getPaymentStatusInfo = (status?: string) => {
        const normalized = (status || '').toLowerCase();
        switch (normalized) {
            case 'diverifikasi':
                return {
                    label: 'Pembayaran diverifikasi',
                    badgeClass: 'bg-emerald-500 text-white',
                    description: 'Pembayaran Anda telah diverifikasi. Selamat!',
                };
            case 'ditolak':
                return {
                    label: 'Pembayaran ditolak',
                    badgeClass: 'bg-red-500 text-white',
                    description: 'Silakan kirim ulang bukti pembayaran.',
                };
            case 'pending':
            default:
                return {
                    label: 'Menunggu verifikasi',
                    badgeClass: 'bg-yellow-400 text-black',
                    description: 'Tim kami sedang memverifikasi pembayaran Anda.',
                };
        }
    };

    // Fungsi untuk format currency
    const formatCurrency = (value?: string | number) => {
        if (value === undefined || value === null) return 'Rp 0';
        const numberValue = typeof value === 'string' ? parseFloat(value) : value;
        if (Number.isNaN(numberValue)) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(numberValue);
    };

    // Fungsi untuk menghitung total biaya
    const calculateTotalBiaya = () => {
        if (!userData?.perlombaan || userData.perlombaan.length === 0) return 0;

        return userData.perlombaan.reduce((total, perlombaan) => {
            const biaya = perlombaan.biaya_pendaftaran;
            if (biaya === undefined || biaya === null || biaya === 0 || biaya === '0') {
                return total;
            }
            const numberValue = typeof biaya === 'string' ? parseFloat(biaya) : biaya;
            return total + (Number.isNaN(numberValue) ? 0 : numberValue);
        }, 0);
    };

    const totalBiaya = calculateTotalBiaya();

    if (!isClient || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{
                background: "linear-gradient(135deg, #5c94fc 0%, #4070f4 50%, #3051d3 100%)"
            }}>
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }

    if (!userData) {
        return null;
    }

    return (
        <>
            <Head>
                <title>Dashboard - Al Amin Got Talent 2026</title>
                <meta name="description" content="Dashboard peserta Al Amin Got Talent 2026" />
                <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
            </Head>

            <div className="min-h-screen text-white relative" style={{
                fontFamily: "'Inter', sans-serif",
                background: "linear-gradient(135deg, #5c94fc 0%, #4070f4 50%, #3051d3 100%)",
                overflowX: "hidden",
                position: "relative"
            }}>
                {/* Background Pattern */}
                <div className="fixed w-full h-full pointer-events-none z-0" style={{
                    backgroundImage: `
                        repeating-linear-gradient(0deg, transparent, transparent 35px, rgba(255,255,255,.03) 35px, rgba(255,255,255,.03) 36px),
                        repeating-linear-gradient(90deg, transparent, transparent 35px, rgba(255,255,255,.03) 35px, rgba(255,255,255,.03) 36px)
                    `
                }}></div>

                {/* Clouds Background */}
                <div className="cloud absolute hidden md:block" style={{ top: '100px', left: '5%', animation: 'float-cloud 20s linear infinite', zIndex: '60' }}></div>
                <div className="cloud absolute hidden md:block" style={{ top: '200px', right: '10%', animation: 'float-cloud 25s linear infinite', zIndex: '60' }}></div>

                {/* Navigation */}
                <nav id="navbar" className="fixed w-full z-50 px-4 md:px-8 py-4" style={{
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
                                className="w-16 h-16 md:w-32 md:h-32"
                                style={{
                                    filter: "drop-shadow(2px 2px 0 #000)"
                                }}
                            />
                            <span className="pixel-text text-white text-xs md:text-base hidden sm:block" style={{ textShadow: "2px 2px 0 #000" }}>AL AMIN GOT TALENT</span>
                        </div>

                        {/* Desktop Menu */}
                        <div className="hidden md:flex space-x-6 pixel-text text-xs">
                            <Link href="/alamingottalent" className="hover:text-yellow-300 transition">HOME</Link>
                            <a href="#" className="hover:text-yellow-300 transition">PERLOMBAAN</a>
                            <a href="#" className="hover:text-yellow-300 transition">PESERTA</a>
                            <span className="text-yellow-300">DASHBOARD</span>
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
                            <button
                                onClick={handleLogout}
                                className="text-white hover:text-yellow-300 transition flex items-center space-x-2"
                            >
                                <LogOut size={16} />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>

                    {/* Mobile Menu */}
                    {isMobileMenuOpen && (
                        <div className="md:hidden absolute top-full left-0 w-full bg-black/90 backdrop-blur-md border-t-2 border-yellow-400">
                            <div className="px-4 py-6 space-y-4">
                                <Link href="/alamingottalent" className="block text-white hover:text-yellow-300 transition pixel-text text-sm">HOME</Link>
                                <a href="#" className="block text-white hover:text-yellow-300 transition pixel-text text-sm">PERLOMBAAN</a>
                                <a href="#" className="block text-white hover:text-yellow-300 transition pixel-text text-sm">PESERTA</a>
                                <span className="block text-yellow-300 pixel-text text-sm">DASHBOARD</span>
                                <div className="pt-4 border-t border-gray-600">
                                    <button
                                        onClick={handleLogout}
                                        className="block text-white hover:text-yellow-300 transition w-full text-left"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </nav>

                {/* Dashboard Content */}
                <section className="px-4 md:px-8 pb-20 pt-32 relative z-10">
                    <div className="max-w-7xl mx-auto">
                        {/* Welcome Section */}
                        <div className="mb-8">
                            <div className="bg-white rounded-lg border-4 border-black p-6 md:p-8" style={{
                                boxShadow: '0 12px 0 #000, 0 15px 40px rgba(0,0,0,0.4)'
                            }}>
                                <div className="flex items-center space-x-4 mb-4">
                                    <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full border-4 border-black flex items-center justify-center" style={{
                                        boxShadow: '0 4px 0 #000'
                                    }}>
                                        <User size={32} className="text-white" />
                                    </div>
                                    <div>
                                        <h1 className="hero-title text-xl sm:text-2xl md:text-3xl text-black mb-2" style={{
                                            fontFamily: "'Press Start 2P', cursive",
                                            textShadow: "3px 3px 0px #000",
                                            lineHeight: "1.4"
                                        }}>
                                            SELAMAT DATANG!
                                        </h1>
                                        <p className="text-gray-600 text-sm md:text-base">
                                            {userData.nama_lengkap || 'Peserta'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Total Biaya Card */}
                        {userData.perlombaan && userData.perlombaan.length > 0 && (
                            <div className="mb-6 md:mb-8">
                                <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg border-4 border-black p-6 md:p-8" style={{
                                    boxShadow: '0 12px 0 #000, 0 15px 40px rgba(0,0,0,0.4)'
                                }}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-16 h-16 bg-white/20 rounded-full border-4 border-white flex items-center justify-center" style={{
                                                boxShadow: '0 4px 0 #000'
                                            }}>
                                                <DollarSign size={32} className="text-white" />
                                            </div>
                                            <div>
                                                <h3 className="text-white text-sm md:text-base font-bold mb-1">TOTAL BIAYA PENDAFTARAN</h3>
                                                <p className="text-white/90 text-xs">Jumlah yang harus dibayarkan</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-white" style={{
                                                fontFamily: "'Press Start 2P', cursive",
                                                textShadow: "2px 2px 0px #000"
                                            }}>
                                                {totalBiaya === 0 ? 'GRATIS' : formatCurrency(totalBiaya)}
                                            </p>
                                            {totalBiaya > 0 && (
                                                <p className="text-white/80 text-xs mt-1">
                                                    {userData.perlombaan.length} {userData.perlombaan.length === 1 ? 'perlombaan' : 'perlombaan'}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    {totalBiaya > 0 && (
                                        <div className="mt-6 pt-6 border-t-2 border-white/30 space-y-4">
                                            <div className="bg-white/10 border-2 border-white/30 rounded-lg p-4">
                                                {paymentStatus ? (
                                                    <>
                                                        <p className="text-white/80 text-xs uppercase tracking-wide mb-2">Status Pembayaran</p>
                                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${getPaymentStatusInfo(paymentStatus.status).badgeClass}`}>
                                                            {getPaymentStatusInfo(paymentStatus.status).label}
                                                        </span>
                                                        <p className="text-white/80 text-xs mt-2">
                                                            {getPaymentStatusInfo(paymentStatus.status).description}
                                                        </p>
                                                        {paymentStatus.status === 'ditolak' && paymentStatus.catatan_admin && (
                                                            <p className="text-red-200 text-xs mt-2">
                                                                Catatan: {paymentStatus.catatan_admin}
                                                            </p>
                                                        )}
                                                    </>
                                                ) : (
                                                    <p className="text-white/80 text-sm">Belum ada konfirmasi pembayaran.</p>
                                                )}
                                            </div>

                                            {(!paymentStatus || paymentStatus.status === 'ditolak') && (
                                                <Link
                                                    href="/konfirmasi-pembayaran-alamingottalent"
                                                    className="w-full flex items-center justify-center gap-2 bg-white text-emerald-600 hover:bg-gray-100 px-6 py-3 rounded-lg font-bold transition-all transform hover:scale-105 active:scale-95"
                                                    style={{
                                                        border: "3px solid #000",
                                                        boxShadow: "0 4px 0 #000",
                                                        fontFamily: "'Press Start 2P', cursive",
                                                        fontSize: "10px"
                                                    }}
                                                >
                                                    <DollarSign size={16} />
                                                    <span>{paymentStatus?.status === 'ditolak' ? 'KIRIM ULANG KONFIRMASI' : 'KONFIRMASI PEMBAYARAN'}</span>
                                                </Link>
                                            )}

                                            {paymentStatus && paymentStatus.status === 'pending' && (
                                                <p className="text-white/80 text-xs italic">
                                                    Konfirmasi pembayaran Anda sedang kami proses. Mohon tunggu.
                                                </p>
                                            )}
                                            {paymentStatus && paymentStatus.status === 'diverifikasi' && (
                                                <p className="text-white text-xs font-semibold">
                                                    Pembayaran Anda telah diverifikasi. Tidak perlu mengirim konfirmasi ulang.
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                            {/* Profile Information */}
                            <div className="bg-white rounded-lg border-4 border-black p-6 md:p-8" style={{
                                boxShadow: '0 12px 0 #000, 0 15px 40px rgba(0,0,0,0.4)'
                            }}>
                                <h2 className="text-xl md:text-2xl font-bold text-black mb-6 pixel-text" style={{
                                    fontFamily: "'Press Start 2P', cursive",
                                    textShadow: "2px 2px 0px #000",
                                    lineHeight: "1.4"
                                }}>
                                    INFORMASI PROFIL
                                </h2>
                                <div className="space-y-4">
                                    {userData.nama_lengkap && (
                                        <div className="flex items-start space-x-3">
                                            <User size={20} className="text-gray-600 mt-1" />
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold">NAMA LENGKAP</p>
                                                <p className="text-black font-semibold">{userData.nama_lengkap}</p>
                                            </div>
                                        </div>
                                    )}
                                    {userData.email && (
                                        <div className="flex items-start space-x-3">
                                            <Mail size={20} className="text-gray-600 mt-1" />
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold">EMAIL</p>
                                                <p className="text-black font-semibold">{userData.email}</p>
                                            </div>
                                        </div>
                                    )}
                                    {userData.no_hp && (
                                        <div className="flex items-start space-x-3">
                                            <Phone size={20} className="text-gray-600 mt-1" />
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold">NO HP</p>
                                                <p className="text-black font-semibold">{userData.no_hp}</p>
                                            </div>
                                        </div>
                                    )}
                                    {userData.asal_sekolah && (
                                        <div className="flex items-start space-x-3">
                                            <BookOpen size={20} className="text-gray-600 mt-1" />
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold">ASAL SEKOLAH</p>
                                                <p className="text-black font-semibold">{userData.asal_sekolah}</p>
                                            </div>
                                        </div>
                                    )}
                                    {userData.jenjang_pendidikan && (
                                        <div className="flex items-start space-x-3">
                                            <Award size={20} className="text-gray-600 mt-1" />
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold">JENJANG PENDIDIKAN</p>
                                                <p className="text-black font-semibold">{userData.jenjang_pendidikan.jenjang_pendidikan}</p>
                                            </div>
                                        </div>
                                    )}
                                    {userData.alamat_sekolah && (
                                        <div className="flex items-start space-x-3">
                                            <MapPin size={20} className="text-gray-600 mt-1" />
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold">ALAMAT SEKOLAH</p>
                                                <p className="text-black font-semibold text-sm">{userData.alamat_sekolah}</p>
                                            </div>
                                        </div>
                                    )}
                                    {userData.alamat_rumah && (
                                        <div className="flex items-start space-x-3">
                                            <MapPin size={20} className="text-gray-600 mt-1" />
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold">ALAMAT RUMAH</p>
                                                <p className="text-black font-semibold text-sm">{userData.alamat_rumah}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Perlombaan Section */}
                            <div className="bg-white rounded-lg border-4 border-black p-6 md:p-8" style={{
                                boxShadow: '0 12px 0 #000, 0 15px 40px rgba(0,0,0,0.4)'
                            }}>
                                <h2 className="text-xl md:text-2xl font-bold text-black mb-6 pixel-text" style={{
                                    fontFamily: "'Press Start 2P', cursive",
                                    textShadow: "2px 2px 0px #000",
                                    lineHeight: "1.4"
                                }}>
                                    PERLOMBAAN
                                </h2>
                                {userData.perlombaan && userData.perlombaan.length > 0 ? (
                                    <div className="space-y-3">
                                        {userData.perlombaan.map((perlombaan, index) => (
                                            <div
                                                key={perlombaan.id || index}
                                                className="p-4 rounded border-4 border-black bg-gradient-to-br from-yellow-400 to-yellow-500"
                                                style={{
                                                    boxShadow: '0 4px 0 #000'
                                                }}
                                            >
                                                <div className="flex items-center space-x-3">
                                                    <Award size={24} className="text-white" />
                                                    <div className="flex-1">
                                                        <p className="font-bold text-black text-sm md:text-base">
                                                            {perlombaan.jenis_perlombaan}
                                                        </p>
                                                        {perlombaan.jenjang_pendidikan && (
                                                            <p className="text-xs text-gray-700 mt-1">
                                                                {perlombaan.jenjang_pendidikan.jenjang_pendidikan}
                                                            </p>
                                                        )}
                                                        {perlombaan.biaya_pendaftaran !== undefined && (
                                                            <p className="text-xs font-semibold mt-1">
                                                                {(perlombaan.biaya_pendaftaran === 0 || perlombaan.biaya_pendaftaran === '0' || !perlombaan.biaya_pendaftaran)
                                                                    ? <span className="text-green-600">Gratis</span>
                                                                    : <span className="text-emerald-600">{formatCurrency(perlombaan.biaya_pendaftaran)}</span>
                                                                }
                                                            </p>
                                                        )}
                                                        {perlombaan.contact_person && (
                                                            <div className="flex items-center gap-2 mt-2 text-xs font-semibold text-blue-700">
                                                                <Phone size={14} className="text-blue-600" />
                                                                <a
                                                                    href={`tel:${perlombaan.contact_person}`}
                                                                    className="underline hover:text-blue-900 transition-colors"
                                                                >
                                                                    {perlombaan.contact_person}
                                                                </a>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <AlertCircle size={48} className="text-gray-400 mx-auto mb-4" />
                                        <p className="text-gray-600 text-sm">Belum ada perlombaan yang didaftarkan</p>
                                        <Link
                                            href="/pendaftaran-alamingottalent"
                                            className="inline-block mt-4 btn-primary px-6 py-3 rounded text-white text-sm"
                                            style={{
                                                background: "linear-gradient(180deg, #ff3b3b 0%, #c71f1f 100%)",
                                                border: "4px solid #000",
                                                boxShadow: "0 8px 0 #8b0000, 0 10px 20px rgba(0,0,0,0.5)",
                                                fontFamily: "'Press Start 2P', cursive",
                                            }}
                                        >
                                            DAFTAR PERLOMBAAN
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Footer Section */}
                <footer className="relative z-10" style={{
                    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
                    borderTop: "4px solid #000"
                }}>
                    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8">
                            {/* Logo & Description */}
                            <div className="md:col-span-2">
                                <div className="flex items-center space-x-2 md:space-x-3 mb-4">
                                    <img
                                        src="/assets/images/alamingottalent/logo.png"
                                        alt="Al Amin Got Talent Logo"
                                        className="w-12 h-12 md:w-16 md:h-16"
                                        style={{
                                            filter: "drop-shadow(2px 2px 0 #000)"
                                        }}
                                    />
                                    <span className="pixel-text text-white text-sm md:text-lg" style={{ textShadow: "2px 2px 0 #000" }}>
                                        AL AMIN GOT TALENT
                                    </span>
                                </div>
                                <p className="text-gray-300 text-sm mb-4 leading-relaxed">
                                    Ajang kompetisi talenta terbesar untuk siswa-siswi Pesantren Persatuan Islam 80 Al Amin.
                                    Temukan bakat terbaik dalam berbagai bidang seni, olahraga, dan akademik.
                                </p>
                            </div>

                            {/* Quick Links */}
                            <div>
                                <h3 className="pixel-text text-white text-sm mb-4" style={{ textShadow: "2px 2px 0 #000" }}>
                                    MENU CEPAT
                                </h3>
                                <ul className="space-y-2">
                                    <li><Link href="/alamingottalent" className="text-gray-300 hover:text-yellow-300 transition text-sm">Beranda</Link></li>
                                    <li><a href="#" className="text-gray-300 hover:text-yellow-300 transition text-sm">Daftar Perlombaan</a></li>
                                    <li><a href="#" className="text-gray-300 hover:text-yellow-300 transition text-sm">Peserta</a></li>
                                    <li><Link href="/dashboard-alamingottalent" className="text-gray-300 hover:text-yellow-300 transition text-sm">Dashboard</Link></li>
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
                                </div>
                            </div>
                        </div>

                        {/* Bottom Section */}
                        <div className="border-t border-gray-600 mt-8 pt-8">
                            <div className="flex flex-col md:flex-row justify-between items-center">
                                <div className="flex items-center space-x-4 mb-4 md:mb-0">
                                    <div className="flex space-x-2">
                                        <div className="w-3 h-3 bg-red-500 rounded-full border border-black"></div>
                                        <div className="w-3 h-3 bg-yellow-400 rounded-full border border-black"></div>
                                        <div className="w-3 h-3 bg-green-500 rounded-full border border-black"></div>
                                    </div>
                                    <span className="text-gray-400 text-xs">
                                        © 2026 Al Amin Got Talent. All rights reserved.
                                    </span>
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
                    .hero-title {
                        font-family: 'Press Start 2P', cursive;
                        text-shadow: 4px 4px 0px #000, 6px 6px 0px rgba(0,0,0,0.3);
                        line-height: 1.4;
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
                        transform: translateY(2px);
                        box-shadow: 0 6px 0 #8b0000, 0 8px 15px rgba(0,0,0,0.5);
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
                    
                    nav.scrolled {
                        background: linear-gradient(180deg, #ff3b3b 0%, #c71f1f 100%) !important;
                        backdrop-filter: blur(10px);
                        border-bottom: none !important;
                        box-shadow: 0 8px 20px rgba(0,0,0,0.5) !important;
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

export default DashboardAlAminGotTalent;

