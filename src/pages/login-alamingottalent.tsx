import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'react-feather';
import api from '../api/axios';
import endpoints from '../api/endpoints';

const LoginAlAminGotTalent = () => {
    const router = useRouter();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState<{ email: string; password: string }>({ email: '', password: '' });
    const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({ email: false, password: false });
    const [loading, setLoading] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [toastType, setToastType] = useState<'success' | 'error'>('success');
    const [toastMessage, setToastMessage] = useState('');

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

    // Validasi per field
    const validate = (name: string, value: string) => {
        switch (name) {
            case 'email':
                if (!value) return 'Email wajib diisi';
                if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) return 'Format email tidak valid';
                return '';
            case 'password':
                if (!value) return 'Password wajib diisi';
                if (value.length < 6) return 'Password minimal 6 karakter';
                return '';
            default:
                return '';
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
        setError((prev) => ({ ...prev, [name]: validate(name, value) }));
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setTouched((prev) => ({ ...prev, [name]: true }));
        setError((prev) => ({ ...prev, [name]: validate(name, value) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const newError = {
            email: validate('email', form.email),
            password: validate('password', form.password)
        };
        setError(newError);
        setTouched({ email: true, password: true });
        setShowToast(false);

        if (!newError.email && !newError.password) {
            setLoading(true);
            try {
                const res = await api.post(endpoints.auth.login, form);
                const data = res.data;
                if (data.success && data.data?.token) {
                    localStorage.setItem('token', data.data.token);
                    localStorage.setItem('user', JSON.stringify(data.data.user || data.data));
                    setToastType('success');
                    setToastMessage(data.message || 'Login berhasil!');
                    setShowToast(true);

                    setTimeout(() => {
                        router.push('/dashboard-alamingottalent');
                    }, 1500);
                } else {
                    throw new Error(data.message || 'Login gagal');
                }
            } catch (err: any) {
                const errorMessage = err?.response?.data?.message || err?.message || 'Email atau password salah';
                setToastType('error');
                setToastMessage(errorMessage);
                setShowToast(true);
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <>
            <Head>
                <title>Login - Al Amin Got Talent 2026</title>
                <meta name="description" content="Login untuk Al Amin Got Talent 2026" />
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
                            <span className="text-yellow-300">LOGIN</span>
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
                            <Link href="/alamingottalent" className="text-white hover:text-yellow-300 transition">
                                ← Kembali
                            </Link>
                        </div>
                    </div>

                    {/* Mobile Menu */}
                    {isMobileMenuOpen && (
                        <div className="md:hidden absolute top-full left-0 w-full bg-black/90 backdrop-blur-md border-t-2 border-yellow-400">
                            <div className="px-4 py-6 space-y-4">
                                <Link href="/alamingottalent" className="block text-white hover:text-yellow-300 transition pixel-text text-sm">HOME</Link>
                                <a href="#" className="block text-white hover:text-yellow-300 transition pixel-text text-sm">PERLOMBAAN</a>
                                <a href="#" className="block text-white hover:text-yellow-300 transition pixel-text text-sm">PESERTA</a>
                                <span className="block text-yellow-300 pixel-text text-sm">LOGIN</span>
                                <div className="pt-4 border-t border-gray-600">
                                    <Link href="/alamingottalent" className="block text-white hover:text-yellow-300 transition mb-3">
                                        ← Kembali
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}
                </nav>

                {/* Toast Notification */}
                {showToast && (
                    <div className="fixed top-24 right-4 z-50" style={{
                        animation: 'slideIn 0.3s ease-out'
                    }}>
                        <div className={`p-4 rounded-lg border-4 border-black shadow-lg ${toastType === 'success'
                            ? 'bg-green-500'
                            : 'bg-red-500'
                            }`} style={{
                                boxShadow: '0 8px 0 #000'
                            }}>
                            <div className="flex items-center space-x-3">
                                {toastType === 'success' ? (
                                    <CheckCircle className="text-white" size={24} />
                                ) : (
                                    <AlertCircle className="text-white" size={24} />
                                )}
                                <p className="text-white font-bold text-sm">{toastMessage}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Form Section */}
                <section className="px-4 md:px-8 pb-20 pt-32 relative z-10">
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-white rounded-lg border-4 border-black p-6 md:p-8" style={{
                            boxShadow: '0 12px 0 #000, 0 15px 40px rgba(0,0,0,0.4)'
                        }}>
                            {/* Header */}
                            <div className="text-center mb-8">
                                <h1 className="hero-title text-xl sm:text-2xl md:text-3xl mb-2 text-black" style={{
                                    fontFamily: "'Press Start 2P', cursive",
                                    textShadow: "3px 3px 0px #000",
                                    lineHeight: "1.4"
                                }}>
                                    LOGIN
                                </h1>
                                <p className="text-gray-600 text-sm md:text-base">Masuk ke akun Anda untuk melanjutkan</p>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Email Field */}
                                <div>
                                    <label htmlFor="email" className="block text-sm font-bold text-black mb-2">
                                        <Mail size={16} className="inline mr-2" />
                                        Email *
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        className={`w-full px-4 py-3 rounded border-4 border-black text-black ${error.email && touched.email
                                            ? 'border-red-500'
                                            : 'border-gray-300'
                                            }`}
                                        style={{
                                            boxShadow: '0 4px 0 #000'
                                        }}
                                        placeholder="email@example.com"
                                        value={form.email}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                    />
                                    {error.email && touched.email && (
                                        <div className="text-red-500 text-xs mt-1 flex items-center">
                                            <AlertCircle size={12} className="mr-1" />
                                            {error.email}
                                        </div>
                                    )}
                                </div>

                                {/* Password Field */}
                                <div>
                                    <label htmlFor="password" className="block text-sm font-bold text-black mb-2">
                                        <Lock size={16} className="inline mr-2" />
                                        Password *
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="password"
                                            name="password"
                                            type={showPassword ? 'text' : 'password'}
                                            autoComplete="current-password"
                                            className={`w-full px-4 py-3 pr-12 rounded border-4 border-black text-black ${error.password && touched.password
                                                ? 'border-red-500'
                                                : 'border-gray-300'
                                                }`}
                                            style={{
                                                boxShadow: '0 4px 0 #000'
                                            }}
                                            placeholder="Minimal 6 karakter"
                                            value={form.password}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                        />
                                        <button
                                            type="button"
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                        </button>
                                    </div>
                                    {error.password && touched.password && (
                                        <div className="text-red-500 text-xs mt-1 flex items-center">
                                            <AlertCircle size={12} className="mr-1" />
                                            {error.password}
                                        </div>
                                    )}
                                </div>

                                {/* Submit Button */}
                                <div className="pt-4">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="btn-primary w-full px-6 py-4 rounded text-white text-sm md:text-base disabled:opacity-50 disabled:cursor-not-allowed"
                                        style={{
                                            background: "linear-gradient(180deg, #ff3b3b 0%, #c71f1f 100%)",
                                            border: "4px solid #000",
                                            boxShadow: "0 8px 0 #8b0000, 0 10px 20px rgba(0,0,0,0.5)",
                                            transition: "all 0.1s ease",
                                            fontFamily: "'Press Start 2P', cursive",
                                        }}
                                        onMouseDown={(e) => {
                                            e.currentTarget.style.transform = 'translateY(4px)';
                                            e.currentTarget.style.boxShadow = '0 4px 0 #8b0000, 0 6px 10px rgba(0,0,0,0.5)';
                                        }}
                                        onMouseUp={(e) => {
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = '0 8px 0 #8b0000, 0 10px 20px rgba(0,0,0,0.5)';
                                        }}
                                    >
                                        {loading ? 'MEMPROSES...' : 'LOGIN'}
                                    </button>
                                </div>

                                {/* Info */}
                                <div className="text-center pt-4">
                                    <p className="text-gray-600 text-xs">
                                        Belum punya akun?{' '}
                                        <Link href="/pendaftaran-alamingottalent" className="text-blue-600 hover:text-blue-800 font-bold">
                                            Daftar Sekarang
                                        </Link>
                                    </p>
                                </div>
                            </form>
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
                                <div className="flex space-x-3 md:space-x-4">
                                    <div className="social-icon w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center">
                                        <span className="text-sm md:text-lg">📘</span>
                                    </div>
                                    <div className="social-icon w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center">
                                        <span className="text-sm md:text-lg">📷</span>
                                    </div>
                                    <div className="social-icon w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center">
                                        <span className="text-sm md:text-lg">🐦</span>
                                    </div>
                                    <div className="social-icon w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center">
                                        <span className="text-sm md:text-lg">📺</span>
                                    </div>
                                </div>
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
                    
                    .btn-primary:hover:not(:disabled) {
                        transform: translateY(2px);
                        box-shadow: 0 6px 0 #8b0000, 0 8px 15px rgba(0,0,0,0.5);
                    }
                    
                    .btn-primary:active:not(:disabled) {
                        transform: translateY(4px);
                        box-shadow: 0 4px 0 #8b0000, 0 6px 10px rgba(0,0,0,0.5);
                    }
                    
                    .social-icon {
                        background: linear-gradient(180deg, #ffd700 0%, #ffed4e 100%);
                        border: 3px solid #000;
                        box-shadow: 0 4px 0 #000;
                        transition: all 0.1s ease;
                    }
                    
                    .social-icon:hover {
                        transform: translateY(2px);
                        box-shadow: 0 2px 0 #000;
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
                    
                    @keyframes slideIn {
                        from {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(0);
                            opacity: 1;
                        }
                    }
                `}</style>
            </div>
        </>
    );
};

export default LoginAlAminGotTalent;
