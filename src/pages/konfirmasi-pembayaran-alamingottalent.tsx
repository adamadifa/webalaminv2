import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { Upload, Calendar, CreditCard, CheckCircle, AlertCircle, ArrowLeft, X } from 'react-feather';
import api from '../api/axios';
import endpoints from '../api/endpoints';

const validationSchema = Yup.object({
    tanggal_pembayaran: Yup.string().required('Tanggal pembayaran wajib diisi'),
    jumlah_pembayaran: Yup.number()
        .typeError('Jumlah pembayaran harus angka')
        .required('Jumlah pembayaran wajib diisi')
        .min(1, 'Jumlah pembayaran minimal 1'),
    metode_pembayaran: Yup.string().required('Metode pembayaran wajib dipilih'),
    bukti_pembayaran: Yup.mixed()
        .required('Bukti pembayaran wajib diupload')
        .test('fileRequired', 'Bukti pembayaran wajib diupload', (value) => value instanceof File),
});

const metodePembayaranOptions = [
    { value: 'transfer', label: 'Transfer Bank' },
    { value: 'tunai', label: 'Tunai' },
];

const KonfirmasiPembayaranAlAminGotTalent = () => {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [toastType, setToastType] = useState<'success' | 'error'>('success');
    const [toastMessage, setToastMessage] = useState('');
    const [buktiPreview, setBuktiPreview] = useState<string | null>(null);
    const [totalBiaya, setTotalBiaya] = useState(0);
    const [loading, setLoading] = useState(true);
    const [konfirmasiData, setKonfirmasiData] = useState<any>(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        // Check authentication
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            if (!token) {
                router.push('/login-alamingottalent');
                return;
            }

            // Fetch user data untuk mendapatkan total biaya
            const fetchUserData = async () => {
                try {
                    const response = await api.get(endpoints.alamingottalent.getProfile, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });

                    if (response.data?.success && response.data?.data) {
                        const userData = response.data.data;
                        if (userData.perlombaan && userData.perlombaan.length > 0) {
                            const total = userData.perlombaan.reduce((sum: number, p: any) => {
                                const biaya = p.biaya_pendaftaran;
                                if (biaya === undefined || biaya === null || biaya === 0 || biaya === '0') {
                                    return sum;
                                }
                                const numberValue = typeof biaya === 'string' ? parseFloat(biaya) : biaya;
                                return sum + (Number.isNaN(numberValue) ? 0 : numberValue);
                            }, 0);
                            setTotalBiaya(total);
                        }
                    }
                } catch (error) {
                    console.error('Error fetching user data:', error);
                } finally {
                    setLoading(false);
                }
            };

            // Fetch konfirmasi pembayaran yang sudah ada
            const fetchKonfirmasi = async () => {
                try {
                    const response = await api.get(endpoints.alamingottalent.getKonfirmasiPembayaran, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });

                    if (response.data?.success && response.data?.data) {
                        setKonfirmasiData(response.data.data);
                    }
                } catch (error: any) {
                    // 404 berarti belum ada konfirmasi, ini normal
                    if (error.response?.status !== 404) {
                        console.error('Error fetching konfirmasi:', error);
                        // Jika error selain 404, bisa tampilkan notifikasi
                        if (error.response?.status === 401) {
                            router.push('/login-alamingottalent');
                        }
                    }
                }
            };

            fetchUserData();
            fetchKonfirmasi();
        }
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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setFieldValue: any) => {
        const file = e.target.files?.[0];
        if (file) {
            setFieldValue('bukti_pembayaran', file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setBuktiPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (values: any, { setSubmitting, setFieldError, setFieldTouched }: any) => {
        setIsSubmitting(true);
        setShowToast(false);

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                router.push('/login-alamingottalent');
                return;
            }

            const formData = new FormData();
            
            // Format data sesuai dengan API
            formData.append('tanggal_pembayaran', values.tanggal_pembayaran);
            // Kirim jumlah_pembayaran sebagai number (bukan string)
            formData.append('jumlah_pembayaran', parseFloat(values.jumlah_pembayaran).toString());
            formData.append('metode_pembayaran', values.metode_pembayaran);
            formData.append('bukti_pembayaran', values.bukti_pembayaran);
            if (values.keterangan) {
                formData.append('keterangan', values.keterangan);
            }

            const response = await api.post(endpoints.alamingottalent.konfirmasiPembayaran, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.data?.success) {
                setToastType('success');
                setToastMessage(response.data?.message || 'Konfirmasi pembayaran berhasil dikirim!');
                setShowToast(true);
                
                // Fetch ulang data konfirmasi
                try {
                    const konfirmasiResponse = await api.get(endpoints.alamingottalent.getKonfirmasiPembayaran, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    if (konfirmasiResponse.data?.success && konfirmasiResponse.data?.data) {
                        setKonfirmasiData(konfirmasiResponse.data.data);
                    }
                } catch (fetchError) {
                    // Jika fetch error, tetap set data dari response
                    if (response.data?.data) {
                        setKonfirmasiData(response.data.data);
                    }
                }
            } else {
                throw new Error(response.data?.message || 'Gagal mengirim konfirmasi pembayaran');
            }
        } catch (error: any) {
            // Handle validation errors dari backend
            if (error.response?.status === 422 && error.response?.data?.errors) {
                const errors = error.response.data.errors;
                Object.keys(errors).forEach((field) => {
                    const fieldName = field === 'bukti_pembayaran' ? 'bukti_pembayaran' : field;
                    setFieldError(fieldName, Array.isArray(errors[field]) ? errors[field][0] : errors[field]);
                    setFieldTouched(fieldName, true);
                });
                setToastType('error');
                setToastMessage('Mohon periksa kembali form yang diisi');
            } else {
                setToastType('error');
                const errorMessage = error?.response?.data?.message || error?.message || 'Gagal mengirim konfirmasi pembayaran';
                setToastMessage(errorMessage);
            }
            setShowToast(true);
        } finally {
            setIsSubmitting(false);
            setSubmitting(false);
        }
    };

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{
                background: "linear-gradient(135deg, #5c94fc 0%, #4070f4 50%, #3051d3 100%)"
            }}>
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }

    return (
        <>
            <Head>
                <title>Konfirmasi Pembayaran - Al Amin Got Talent 2026</title>
                <meta name="description" content="Konfirmasi pembayaran Al Amin Got Talent 2026" />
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
                            <Link href="/dashboard-alamingottalent" className="hover:text-yellow-300 transition">DASHBOARD</Link>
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
                            <Link href="/dashboard-alamingottalent" className="text-white hover:text-yellow-300 transition flex items-center space-x-2">
                                <ArrowLeft size={16} />
                                <span>Kembali</span>
                            </Link>
                        </div>
                    </div>

                    {/* Mobile Menu */}
                    {isMobileMenuOpen && (
                        <div className="md:hidden absolute top-full left-0 w-full bg-black/90 backdrop-blur-md border-t-2 border-yellow-400">
                            <div className="px-4 py-6 space-y-4">
                                <Link href="/alamingottalent" className="block text-white hover:text-yellow-300 transition pixel-text text-sm">HOME</Link>
                                <a href="#" className="block text-white hover:text-yellow-300 transition pixel-text text-sm">PERLOMBAAN</a>
                                <Link href="/dashboard-alamingottalent" className="block text-white hover:text-yellow-300 transition pixel-text text-sm">DASHBOARD</Link>
                                <div className="pt-4 border-t border-gray-600">
                                    <Link href="/dashboard-alamingottalent" className="block text-white hover:text-yellow-300 transition">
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
                                <button
                                    onClick={() => setShowToast(false)}
                                    className="text-white hover:text-gray-200 ml-2"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Content */}
                <section className="px-4 md:px-8 pb-20 pt-32 relative z-10">
                    <div className="max-w-4xl mx-auto">
                        {/* Header */}
                        <div className="mb-8">
                            <div className="bg-white rounded-lg border-4 border-black p-6 md:p-8" style={{
                                boxShadow: '0 12px 0 #000, 0 15px 40px rgba(0,0,0,0.4)'
                            }}>
                                <h1 className="hero-title text-xl sm:text-2xl md:text-3xl text-black mb-2" style={{
                                    fontFamily: "'Press Start 2P', cursive",
                                    textShadow: "3px 3px 0px #000",
                                    lineHeight: "1.4"
                                }}>
                                    KONFIRMASI PEMBAYARAN
                                </h1>
                                <p className="text-gray-600 text-sm md:text-base">
                                    Upload bukti pembayaran untuk konfirmasi pendaftaran Anda
                                </p>
                                {totalBiaya > 0 && (
                                    <div className="mt-4 p-4 bg-emerald-50 rounded-lg border-2 border-emerald-200">
                                        <p className="text-sm text-gray-600 mb-1">Total yang harus dibayar:</p>
                                        <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalBiaya)}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Status Konfirmasi */}
                        {konfirmasiData && (
                            <div className="mb-8">
                                <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg border-4 border-black p-6 md:p-8" style={{
                                    boxShadow: '0 12px 0 #000, 0 15px 40px rgba(0,0,0,0.4)'
                                }}>
                                    <div className="flex items-center space-x-4 mb-4">
                                        <CheckCircle size={48} className="text-white" />
                                        <div>
                                            <h2 className="text-white text-xl md:text-2xl font-bold mb-2">Konfirmasi Pembayaran Terkirim</h2>
                                            <p className="text-white/90 text-sm">
                                                Status: <span className="font-bold uppercase">
                                                    {konfirmasiData.status === 'diverifikasi' ? 'Diverifikasi' : 
                                                     konfirmasiData.status === 'ditolak' ? 'Ditolak' : 
                                                     'Menunggu Verifikasi'}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                        <div>
                                            <p className="text-white/80 text-xs mb-1">Tanggal Pembayaran</p>
                                            <p className="text-white font-bold">{konfirmasiData.tanggal_pembayaran || '-'}</p>
                                        </div>
                                        <div>
                                            <p className="text-white/80 text-xs mb-1">Jumlah Pembayaran</p>
                                            <p className="text-white font-bold">{formatCurrency(konfirmasiData.jumlah_pembayaran)}</p>
                                        </div>
                                        <div>
                                            <p className="text-white/80 text-xs mb-1">Metode Pembayaran</p>
                                            <p className="text-white font-bold capitalize">{konfirmasiData.metode_pembayaran || '-'}</p>
                                        </div>
                                        {konfirmasiData.bukti_pembayaran && (
                                            <div>
                                                <p className="text-white/80 text-xs mb-1">Bukti Pembayaran</p>
                                                <a
                                                    href={konfirmasiData.bukti_pembayaran}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-white underline hover:text-yellow-300 inline-flex items-center gap-1"
                                                >
                                                    <Upload size={14} />
                                                    Lihat Bukti
                                                </a>
                                            </div>
                                        )}
                                        {konfirmasiData.catatan_admin && (
                                            <div className="md:col-span-2">
                                                <p className="text-white/80 text-xs mb-1">Catatan Admin</p>
                                                <p className="text-white font-semibold text-sm">{konfirmasiData.catatan_admin}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Form Konfirmasi */}
                        {(!konfirmasiData || konfirmasiData.status === 'ditolak') && (
                            <div className="bg-white rounded-lg border-4 border-black p-6 md:p-8" style={{
                                boxShadow: '0 12px 0 #000, 0 15px 40px rgba(0,0,0,0.4)'
                            }}>
                                <Formik
                                    initialValues={{
                                        tanggal_pembayaran: todayStr,
                                        jumlah_pembayaran: totalBiaya,
                                        metode_pembayaran: '',
                                        bukti_pembayaran: null as File | null,
                                        keterangan: '',
                                    }}
                                    validationSchema={validationSchema}
                                    onSubmit={handleSubmit}
                                >
                                    {({ values, setFieldValue, errors, touched, isSubmitting }) => (
                                        <Form className="space-y-6">
                                            {/* Tanggal Pembayaran */}
                                            <div>
                                                <label htmlFor="tanggal_pembayaran" className="block text-sm font-bold text-black mb-2">
                                                    <Calendar size={16} className="inline mr-2" />
                                                    Tanggal Pembayaran *
                                                </label>
                                                <Field
                                                    type="date"
                                                    id="tanggal_pembayaran"
                                                    name="tanggal_pembayaran"
                                                    max={todayStr}
                                                    className={`w-full px-4 py-3 rounded border-4 border-black text-black ${errors.tanggal_pembayaran && touched.tanggal_pembayaran
                                                        ? 'border-red-500'
                                                        : 'border-gray-300'
                                                        }`}
                                                    style={{
                                                        boxShadow: '0 4px 0 #000'
                                                    }}
                                                />
                                                {errors.tanggal_pembayaran && touched.tanggal_pembayaran && (
                                                    <div className="text-red-500 text-xs mt-1 flex items-center">
                                                        <AlertCircle size={12} className="mr-1" />
                                                        {errors.tanggal_pembayaran}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Jumlah Pembayaran */}
                                            <div>
                                                <label htmlFor="jumlah_pembayaran" className="block text-sm font-bold text-black mb-2">
                                                    <CreditCard size={16} className="inline mr-2" />
                                                    Jumlah Pembayaran *
                                                </label>
                                                <Field
                                                    type="number"
                                                    id="jumlah_pembayaran"
                                                    name="jumlah_pembayaran"
                                                    className={`w-full px-4 py-3 rounded border-4 border-black text-black ${errors.jumlah_pembayaran && touched.jumlah_pembayaran
                                                        ? 'border-red-500'
                                                        : 'border-gray-300'
                                                        }`}
                                                    style={{
                                                        boxShadow: '0 4px 0 #000'
                                                    }}
                                                    placeholder="Masukkan jumlah pembayaran"
                                                />
                                                {errors.jumlah_pembayaran && touched.jumlah_pembayaran && (
                                                    <div className="text-red-500 text-xs mt-1 flex items-center">
                                                        <AlertCircle size={12} className="mr-1" />
                                                        {errors.jumlah_pembayaran}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Metode Pembayaran */}
                                            <div>
                                                <label htmlFor="metode_pembayaran" className="block text-sm font-bold text-black mb-2">
                                                    Metode Pembayaran *
                                                </label>
                                                <Field
                                                    as="select"
                                                    id="metode_pembayaran"
                                                    name="metode_pembayaran"
                                                    className={`w-full px-4 py-3 rounded border-4 border-black text-black bg-white ${errors.metode_pembayaran && touched.metode_pembayaran
                                                        ? 'border-red-500'
                                                        : 'border-gray-300'
                                                        }`}
                                                    style={{
                                                        boxShadow: '0 4px 0 #000'
                                                    }}
                                                >
                                                    <option value="">Pilih Metode Pembayaran</option>
                                                    {metodePembayaranOptions.map((option) => (
                                                        <option key={option.value} value={option.value}>
                                                            {option.label}
                                                        </option>
                                                    ))}
                                                </Field>
                                                {errors.metode_pembayaran && touched.metode_pembayaran && (
                                                    <div className="text-red-500 text-xs mt-1 flex items-center">
                                                        <AlertCircle size={12} className="mr-1" />
                                                        {errors.metode_pembayaran}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Upload Bukti Pembayaran */}
                                            <div>
                                                <label className="block text-sm font-bold text-black mb-2">
                                                    <Upload size={16} className="inline mr-2" />
                                                    Bukti Pembayaran *
                                                </label>
                                                <div className="space-y-3">
                                                    <input
                                                        type="file"
                                                        id="bukti_pembayaran"
                                                        accept="image/*,.pdf"
                                                        onChange={(e) => handleFileChange(e, setFieldValue)}
                                                        className="hidden"
                                                    />
                                                    <label
                                                        htmlFor="bukti_pembayaran"
                                                        className={`block w-full px-4 py-3 rounded border-4 border-black cursor-pointer text-center transition ${errors.bukti_pembayaran && touched.bukti_pembayaran
                                                            ? 'border-red-500 bg-red-50'
                                                            : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                                                            }`}
                                                        style={{
                                                            boxShadow: '0 4px 0 #000'
                                                        }}
                                                    >
                                                        <Upload size={20} className="inline mr-2 text-gray-600" />
                                                        <span className="text-black font-semibold">
                                                            {values.bukti_pembayaran ? values.bukti_pembayaran.name : 'Pilih File Bukti Pembayaran'}
                                                        </span>
                                                    </label>
                                                    {errors.bukti_pembayaran && touched.bukti_pembayaran && (
                                                        <div className="text-red-500 text-xs flex items-center">
                                                            <AlertCircle size={12} className="mr-1" />
                                                            {errors.bukti_pembayaran}
                                                        </div>
                                                    )}
                                                    {buktiPreview && (
                                                        <div className="mt-3">
                                                            <img
                                                                src={buktiPreview}
                                                                alt="Preview bukti pembayaran"
                                                                className="max-w-full h-auto rounded border-2 border-gray-300"
                                                                style={{ maxHeight: '300px' }}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Keterangan */}
                                            <div>
                                                <label htmlFor="keterangan" className="block text-sm font-bold text-black mb-2">
                                                    Keterangan (Opsional)
                                                </label>
                                                <Field
                                                    as="textarea"
                                                    id="keterangan"
                                                    name="keterangan"
                                                    rows={3}
                                                    className="w-full px-4 py-3 rounded border-4 border-black text-black resize-none"
                                                    style={{
                                                        boxShadow: '0 4px 0 #000'
                                                    }}
                                                    placeholder="Tambahkan keterangan jika diperlukan"
                                                />
                                            </div>

                                            {/* Submit Button */}
                                            <div className="pt-4">
                                                <button
                                                    type="submit"
                                                    disabled={isSubmitting || isSubmitting}
                                                    className="btn-primary w-full px-6 py-4 rounded text-white text-sm md:text-base disabled:opacity-50 disabled:cursor-not-allowed"
                                                    style={{
                                                        background: "linear-gradient(180deg, #ff3b3b 0%, #c71f1f 100%)",
                                                        border: "4px solid #000",
                                                        boxShadow: "0 8px 0 #8b0000, 0 10px 20px rgba(0,0,0,0.5)",
                                                        transition: "all 0.1s ease",
                                                        fontFamily: "'Press Start 2P', cursive",
                                                    }}
                                                >
                                                    {isSubmitting || isSubmitting ? 'MENGIRIM...' : 'KIRIM KONFIRMASI'}
                                                </button>
                                            </div>
                                        </Form>
                                    )}
                                </Formik>
                            </div>
                        )}
                    </div>
                </section>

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
                    
                    nav.scrolled {
                        background: linear-gradient(180deg, #ff3b3b 0%, #c71f1f 100%) !important;
                        backdrop-filter: blur(10px);
                        border-bottom: none !important;
                        box-shadow: 0 8px 20px rgba(0,0,0,0.5) !important;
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

export default KonfirmasiPembayaranAlAminGotTalent;

