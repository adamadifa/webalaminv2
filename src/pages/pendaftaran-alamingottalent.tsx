import { useState, useEffect, ChangeEvent } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import api from '../api/axios';
import endpoints from '../api/endpoints';
import { useRouter } from 'next/router';
import { User, Phone, MapPin, BookOpen, AlertCircle, CheckCircle } from 'react-feather';

// Validation Schema
const validationSchema = Yup.object({
    nama_lengkap: Yup.string()
        .required('Nama lengkap wajib diisi')
        .min(3, 'Nama lengkap minimal 3 karakter'),
    id_jenjang: Yup.number()
        .required('Jenjang pendidikan wajib dipilih')
        .min(1, 'Pilih jenjang pendidikan'),
    asal_sekolah: Yup.string()
        .required('Asal sekolah wajib diisi')
        .min(3, 'Asal sekolah minimal 3 karakter'),
    alamat_sekolah: Yup.string()
        .required('Alamat sekolah wajib diisi')
        .min(10, 'Alamat sekolah minimal 10 karakter'),
    alamat_rumah: Yup.string()
        .required('Alamat rumah wajib diisi')
        .min(10, 'Alamat rumah minimal 10 karakter'),
    no_hp: Yup.string()
        .required('No HP wajib diisi')
        .matches(/^[0-9]{10,13}$/, 'Format No HP tidak valid (10-13 digit)'),
    perlombaan: Yup.array()
        .of(Yup.number())
        .min(1, 'Pilih minimal 1 perlombaan')
        .required('Pilih minimal 1 perlombaan'),
});

// Data dummy untuk jenjang dan perlombaan (jika API belum tersedia)
const jenjangOptions = [
    { id: 1, jenjang_pendidikan: 'Kober' },
    { id: 2, jenjang_pendidikan: 'TK' },
    { id: 3, jenjang_pendidikan: 'SD' },
    { id: 4, jenjang_pendidikan: 'SMP' },
];

const perlombaanOptions = [
    { id: 1, jenis_perlombaan: 'Match It', id_jenjang: 1, jenjang_pendidikan: { id: 1, jenjang_pendidikan: 'Kober' } },
    { id: 2, jenis_perlombaan: 'Mewarnai Ibu & Anak', id_jenjang: 1, jenjang_pendidikan: { id: 1, jenjang_pendidikan: 'Kober' } },
    { id: 3, jenis_perlombaan: 'Kolase', id_jenjang: 2, jenjang_pendidikan: { id: 2, jenjang_pendidikan: 'TK' } },
    { id: 4, jenis_perlombaan: 'Mewarnai', id_jenjang: 2, jenjang_pendidikan: { id: 2, jenjang_pendidikan: 'TK' } },
    { id: 5, jenis_perlombaan: 'MHQ', id_jenjang: 3, jenjang_pendidikan: { id: 3, jenjang_pendidikan: 'SD' } },
    { id: 6, jenis_perlombaan: 'Archery', id_jenjang: 3, jenjang_pendidikan: { id: 3, jenjang_pendidikan: 'SD' } },
    { id: 7, jenis_perlombaan: 'Olimpiade Matematika', id_jenjang: 4, jenjang_pendidikan: { id: 4, jenjang_pendidikan: 'SMP' } },
    { id: 8, jenis_perlombaan: 'Olimpiade Inggris', id_jenjang: 4, jenjang_pendidikan: { id: 4, jenjang_pendidikan: 'SMP' } },
    { id: 9, jenis_perlombaan: 'Archery', id_jenjang: 4, jenjang_pendidikan: { id: 4, jenjang_pendidikan: 'SMP' } },
    { id: 10, jenis_perlombaan: 'MHQ', id_jenjang: 4, jenjang_pendidikan: { id: 4, jenjang_pendidikan: 'SMP' } },
];

const PendaftaranAlAminGotTalent = () => {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [toastType, setToastType] = useState<'success' | 'error'>('success');
    const [toastMessage, setToastMessage] = useState('');
    const [jenjangList, setJenjangList] = useState(jenjangOptions);
    const [perlombaanList, setPerlombaanList] = useState(perlombaanOptions);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

    useEffect(() => {
        // Fetch jenjang dari API jika tersedia
        const fetchJenjang = async () => {
            try {
                const res = await api.get(endpoints.alamingottalent.getJenjang);
                if (res.data?.success && res.data?.data) {
                    setJenjangList(res.data.data);
                }
            } catch {
                // Fallback ke data dummy
                console.log('Using dummy jenjang data');
            }
        };

        // Fetch perlombaan dari API jika tersedia
        const fetchPerlombaan = async () => {
            try {
                const res = await api.get(endpoints.alamingottalent.getPerlombaan);
                if (res.data?.success && res.data?.data) {
                    setPerlombaanList(res.data.data);
                }
            } catch {
                // Fallback ke data dummy
                console.log('Using dummy perlombaan data');
            }
        };

        fetchJenjang();
        fetchPerlombaan();
    }, []);

    const formatFieldLabel = (field: string) =>
        field
            .split('_')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

    const handleSubmit = async (
        values: any,
        { setSubmitting, resetForm, setFieldError, setFieldTouched }: any
    ) => {
        setIsSubmitting(true);
        setShowToast(false);

        try {
            // Konversi id_jenjang ke number
            const submitData = {
                ...values,
                id_jenjang: Number(values.id_jenjang),
            };

            const response = await api.post(endpoints.alamingottalent.register, submitData);

            if (response.data?.success) {
                setToastType('success');
                setShowToast(true);
                resetForm();

                // Cek apakah response mengembalikan token (auto-login)
                if (response.data?.data?.token && response.data?.data?.user) {
                    // Simpan token dan user data
                    localStorage.setItem('token', response.data.data.token);
                    localStorage.setItem('user', JSON.stringify(response.data.data.user));
                    setToastMessage('Pendaftaran berhasil! Mengarahkan ke dashboard...');

                    // Redirect ke dashboard setelah 1.5 detik
                    setTimeout(() => {
                        router.push('/dashboard-alamingottalent');
                    }, 1500);
                } else {
                    // Jika tidak ada token, redirect ke login page
                    setToastMessage('Pendaftaran berhasil! Silakan login untuk melanjutkan.');
                    setTimeout(() => {
                        router.push('/login-alamingottalent');
                    }, 2000);
                }
            } else {
                throw new Error(response.data?.message || 'Gagal mendaftar');
            }
        } catch (err: any) {
            let toastMsg =
                err?.response?.data?.message ||
                err?.message ||
                'Gagal mendaftar. Mohon coba lagi.';

            setToastType('error');
            const fieldErrors = err?.response?.data?.errors;
            const validationMessages: string[] = [];

            if (fieldErrors && typeof fieldErrors === 'object') {
                Object.entries(fieldErrors).forEach(([field, messages]) => {
                    const message = Array.isArray(messages) ? messages[0] : messages;
                    setFieldError(field, message);
                    setFieldTouched(field, true, false);
                    validationMessages.push(`${formatFieldLabel(field)}: ${message}`);
                });
            }

            if (validationMessages.length > 0) {
                toastMsg = `Validasi gagal: ${validationMessages.join(' | ')}`;
            }

            setToastMessage(toastMsg);
            setShowToast(true);
        } finally {
            setIsSubmitting(false);
            setSubmitting(false);
        }
    };

    const initialValues = {
        nama_lengkap: '',
        id_jenjang: '',
        asal_sekolah: '',
        alamat_sekolah: '',
        alamat_rumah: '',
        no_hp: '',
        perlombaan: [] as number[],
    };

    return (
        <>
            <Head>
                <title>Pendaftaran Al Amin Got Talent 2026</title>
                <meta name="description" content="Daftar untuk mengikuti Al Amin Got Talent 2026" />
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
                            <a href="#" className="text-yellow-300">PERLOMBAAN</a>
                            <a href="#" className="hover:text-yellow-300 transition">PESERTA</a>
                            <Link href="/login-alamingottalent" className="hover:text-yellow-300 transition">LOGIN</Link>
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
                                <a href="#" className="block text-yellow-300 pixel-text text-sm">PERLOMBAAN</a>
                                <a href="#" className="block text-white hover:text-yellow-300 transition pixel-text text-sm">PESERTA</a>
                                <Link href="/login-alamingottalent" className="block text-white hover:text-yellow-300 transition pixel-text text-sm">LOGIN</Link>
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

                {/* Global Loading Overlay */}
                {isSubmitting && (
                    <div className="fixed inset-0 z-[999] flex items-center justify-center">
                        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
                        <div className="relative z-10 flex flex-col items-center gap-4 text-white">
                            <div className="w-16 h-16 border-4 border-yellow-300/60 border-t-transparent rounded-full animate-spin" />
                            <p className="font-bold text-base md:text-lg tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
                                Menyimpan pendaftaran...
                            </p>
                        </div>
                    </div>
                )}

                {/* Form Section */}
                <section className="px-4 md:px-8 pb-20 pt-32 relative z-10">
                    <div className="max-w-4xl mx-auto">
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
                                    FORMULIR PENDAFTARAN
                                </h1>
                                <p className="text-gray-600 text-sm md:text-base">Al Amin Got Talent 2026</p>
                            </div>

                            {/* Form */}
                            <Formik
                                initialValues={initialValues}
                                validationSchema={validationSchema}
                                onSubmit={handleSubmit}
                            >
                                {({ values, setFieldValue, errors, touched }) => (
                                    <Form className="space-y-6">
                                        {/* Nama Lengkap */}
                                        <div>
                                            <label htmlFor="nama_lengkap" className="block text-sm font-bold text-black mb-2">
                                                <User size={16} className="inline mr-2" />
                                                Nama Lengkap *
                                            </label>
                                            <Field
                                                type="text"
                                                id="nama_lengkap"
                                                name="nama_lengkap"
                                                className={`w-full px-4 py-3 rounded border-4 border-black text-black ${errors.nama_lengkap && touched.nama_lengkap
                                                    ? 'border-red-500'
                                                    : 'border-gray-300'
                                                    }`}
                                                style={{
                                                    boxShadow: '0 4px 0 #000'
                                                }}
                                                placeholder="Masukkan nama lengkap"
                                            />
                                            {errors.nama_lengkap && touched.nama_lengkap && (
                                                <div className="text-red-500 text-xs mt-1 flex items-center">
                                                    <AlertCircle size={12} className="mr-1" />
                                                    {errors.nama_lengkap}
                                                </div>
                                            )}
                                        </div>

                                        {/* Jenjang Pendidikan */}
                                        <div>
                                            <label htmlFor="id_jenjang" className="block text-sm font-bold text-black mb-2">
                                                <BookOpen size={16} className="inline mr-2" />
                                                Jenjang Pendidikan *
                                            </label>
                                            <Field
                                                as="select"
                                                id="id_jenjang"
                                                name="id_jenjang"
                                                onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                                                    const selectedValue = e.target.value;
                                                    setFieldValue('id_jenjang', selectedValue);

                                                    const allowedIds = perlombaanList
                                                        .filter((perlombaan) => selectedValue ? Number(perlombaan.id_jenjang) === Number(selectedValue) : true)
                                                        .map((perlombaan) => perlombaan.id);

                                                    const sanitizedPerlombaan = values.perlombaan.filter((id: number) =>
                                                        allowedIds.includes(id)
                                                    );

                                                    if (sanitizedPerlombaan.length !== values.perlombaan.length) {
                                                        setFieldValue('perlombaan', sanitizedPerlombaan);
                                                    }
                                                }}
                                                className={`w-full px-4 py-3 rounded border-4 border-black text-black bg-white ${errors.id_jenjang && touched.id_jenjang
                                                    ? 'border-red-500'
                                                    : 'border-gray-300'
                                                    }`}
                                                style={{
                                                    boxShadow: '0 4px 0 #000'
                                                }}
                                            >
                                                <option value="">Pilih Jenjang Pendidikan</option>
                                                {jenjangList.map((jenjang) => (
                                                    <option key={jenjang.id} value={jenjang.id}>
                                                        {jenjang.jenjang_pendidikan}
                                                    </option>
                                                ))}
                                            </Field>
                                            {errors.id_jenjang && touched.id_jenjang && (
                                                <div className="text-red-500 text-xs mt-1 flex items-center">
                                                    <AlertCircle size={12} className="mr-1" />
                                                    {errors.id_jenjang}
                                                </div>
                                            )}
                                        </div>

                                        {/* Asal Sekolah */}
                                        <div>
                                            <label htmlFor="asal_sekolah" className="block text-sm font-bold text-black mb-2">
                                                Asal Sekolah *
                                            </label>
                                            <Field
                                                type="text"
                                                id="asal_sekolah"
                                                name="asal_sekolah"
                                                className={`w-full px-4 py-3 rounded border-4 border-black text-black ${errors.asal_sekolah && touched.asal_sekolah
                                                    ? 'border-red-500'
                                                    : 'border-gray-300'
                                                    }`}
                                                style={{
                                                    boxShadow: '0 4px 0 #000'
                                                }}
                                                placeholder="Masukkan asal sekolah"
                                            />
                                            {errors.asal_sekolah && touched.asal_sekolah && (
                                                <div className="text-red-500 text-xs mt-1 flex items-center">
                                                    <AlertCircle size={12} className="mr-1" />
                                                    {errors.asal_sekolah}
                                                </div>
                                            )}
                                        </div>

                                        {/* Alamat Sekolah */}
                                        <div>
                                            <label htmlFor="alamat_sekolah" className="block text-sm font-bold text-black mb-2">
                                                <MapPin size={16} className="inline mr-2" />
                                                Alamat Sekolah *
                                            </label>
                                            <Field
                                                as="textarea"
                                                id="alamat_sekolah"
                                                name="alamat_sekolah"
                                                rows={3}
                                                className={`w-full px-4 py-3 rounded border-4 border-black text-black resize-none ${errors.alamat_sekolah && touched.alamat_sekolah
                                                    ? 'border-red-500'
                                                    : 'border-gray-300'
                                                    }`}
                                                style={{
                                                    boxShadow: '0 4px 0 #000'
                                                }}
                                                placeholder="Masukkan alamat sekolah lengkap"
                                            />
                                            {errors.alamat_sekolah && touched.alamat_sekolah && (
                                                <div className="text-red-500 text-xs mt-1 flex items-center">
                                                    <AlertCircle size={12} className="mr-1" />
                                                    {errors.alamat_sekolah}
                                                </div>
                                            )}
                                        </div>

                                        {/* Alamat Rumah */}
                                        <div>
                                            <label htmlFor="alamat_rumah" className="block text-sm font-bold text-black mb-2">
                                                <MapPin size={16} className="inline mr-2" />
                                                Alamat Rumah *
                                            </label>
                                            <Field
                                                as="textarea"
                                                id="alamat_rumah"
                                                name="alamat_rumah"
                                                rows={3}
                                                className={`w-full px-4 py-3 rounded border-4 border-black text-black resize-none ${errors.alamat_rumah && touched.alamat_rumah
                                                    ? 'border-red-500'
                                                    : 'border-gray-300'
                                                    }`}
                                                style={{
                                                    boxShadow: '0 4px 0 #000'
                                                }}
                                                placeholder="Masukkan alamat rumah lengkap"
                                            />
                                            {errors.alamat_rumah && touched.alamat_rumah && (
                                                <div className="text-red-500 text-xs mt-1 flex items-center">
                                                    <AlertCircle size={12} className="mr-1" />
                                                    {errors.alamat_rumah}
                                                </div>
                                            )}
                                        </div>

                                        {/* No HP */}
                                        <div>
                                            <label htmlFor="no_hp" className="block text-sm font-bold text-black mb-2">
                                                <Phone size={16} className="inline mr-2" />
                                                No HP *
                                            </label>
                                            <Field
                                                type="tel"
                                                id="no_hp"
                                                name="no_hp"
                                                className={`w-full px-4 py-3 rounded border-4 border-black text-black ${errors.no_hp && touched.no_hp
                                                    ? 'border-red-500'
                                                    : 'border-gray-300'
                                                    }`}
                                                style={{
                                                    boxShadow: '0 4px 0 #000'
                                                }}
                                                placeholder="081234567890"
                                            />
                                            {errors.no_hp && touched.no_hp && (
                                                <div className="text-red-500 text-xs mt-1 flex items-center">
                                                    <AlertCircle size={12} className="mr-1" />
                                                    {errors.no_hp}
                                                </div>
                                            )}
                                        </div>

                                        {/* Perlombaan */}
                                        <div>
                                            <label className="block text-sm font-bold text-black mb-3">
                                                <BookOpen size={16} className="inline mr-2" />
                                                Pilih Perlombaan * (Pilih minimal 1)
                                            </label>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {perlombaanList
                                                    .filter((perlombaan) =>
                                                        values.id_jenjang ? Number(perlombaan.id_jenjang) === Number(values.id_jenjang) : true
                                                    )
                                                    .map((perlombaan) => (
                                                        <label
                                                            key={perlombaan.id}
                                                            className={`flex items-center p-3 rounded border-4 border-black cursor-pointer transition ${values.perlombaan.includes(perlombaan.id)
                                                                ? 'bg-yellow-400 border-yellow-500'
                                                                : 'bg-gray-100 border-gray-300'
                                                                }`}
                                                            style={{
                                                                boxShadow: values.perlombaan.includes(perlombaan.id)
                                                                    ? '0 4px 0 #000'
                                                                    : '0 2px 0 #000'
                                                            }}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={values.perlombaan.includes(perlombaan.id)}
                                                                onChange={(e) => {
                                                                    if (e.target.checked) {
                                                                        setFieldValue('perlombaan', [...values.perlombaan, perlombaan.id]);
                                                                    } else {
                                                                        setFieldValue('perlombaan', values.perlombaan.filter((id: number) => id !== perlombaan.id));
                                                                    }
                                                                }}
                                                                className="mr-3 w-5 h-5 cursor-pointer"
                                                            />
                                                            <div className="flex-1">
                                                                <span className="font-bold text-black text-sm">{perlombaan.jenis_perlombaan}</span>
                                                                <span className="block text-xs text-gray-600">({perlombaan.jenjang_pendidikan?.jenjang_pendidikan || ''})</span>
                                                            </div>
                                                        </label>
                                                    ))}
                                            </div>
                                            {values.id_jenjang && perlombaanList.filter((perlombaan) => Number(perlombaan.id_jenjang) === Number(values.id_jenjang)).length === 0 && (
                                                <div className="text-gray-500 text-xs mt-2">
                                                    Belum ada perlombaan untuk jenjang ini.
                                                </div>
                                            )}
                                            {errors.perlombaan && touched.perlombaan && (
                                                <div className="text-red-500 text-xs mt-1 flex items-center">
                                                    <AlertCircle size={12} className="mr-1" />
                                                    {errors.perlombaan}
                                                </div>
                                            )}
                                        </div>

                                        {/* Submit Button */}
                                        <div className="pt-4">
                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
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
                                                {isSubmitting ? 'MENDAFTAR...' : 'DAFTAR SEKARANG'}
                                            </button>
                                        </div>

                                        {/* Info */}
                                        <div className="text-center pt-4">
                                            <p className="text-gray-600 text-xs">
                                                Sudah punya akun?{' '}
                                                <Link href="/login-alamingottalent" className="text-blue-600 hover:text-blue-800 font-bold">
                                                    Login di sini
                                                </Link>
                                            </p>
                                        </div>
                                    </Form>
                                )}
                            </Formik>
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
          
          .gradient-text {
            background: linear-gradient(90deg, #ffd700 0%, #ffed4e 100%);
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
            transform: translateY(2px);
            box-shadow: 0 6px 0 #8b0000, 0 8px 15px rgba(0,0,0,0.5);
          }
          
          .btn-primary:active {
            transform: translateY(4px);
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
            transform: translateY(2px);
            box-shadow: 0 6px 0 #166534, 0 8px 15px rgba(0,0,0,0.5);
          }
          
          .tournament-card {
            background: linear-gradient(180deg, #fff 0%, #f0f0f0 100%);
            border: 4px solid #000;
            box-shadow: 0 8px 0 #000, 0 10px 30px rgba(0,0,0,0.4);
            transition: all 0.2s ease;
          }
          
          .tournament-card:hover {
            transform: translateY(-8px);
            box-shadow: 0 16px 0 #000, 0 18px 40px rgba(0,0,0,0.5);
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
          
          .floating {
            animation: floating 2s ease-in-out infinite;
          }
          
          @keyframes floating {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-15px); }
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
          
          .mushroom {
            width: 60px;
            height: 60px;
            background: #ff3b3b;
            border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
            border: 4px solid #000;
            position: relative;
            box-shadow: 0 4px 0 #000;
          }
          
          .mushroom::before {
            content: '';
            position: absolute;
            width: 20px;
            height: 20px;
            background: #fff;
            border-radius: 50%;
            border: 3px solid #000;
            top: 8px;
            left: 50%;
            transform: translateX(-50%);
          }
          
          .mushroom-stem {
            width: 30px;
            height: 25px;
            background: #fff;
            border: 4px solid #000;
            border-top: none;
            position: absolute;
            bottom: -20px;
            left: 50%;
            transform: translateX(-50%);
            border-radius: 0 0 8px 8px;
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
          
          @keyframes runFromRight {
            0% { 
              transform: translateX(0);
              right: -200px;
            }
            100% { 
              transform: translateX(-100vw);
              right: 100vw;
            }
          }
          
          @keyframes runFromLeft {
            0% { 
              transform: translateX(0) translateY(0);
              left: -200px;
            }
            100% { 
              transform: translateX(0) translateY(0);
              left: calc(100vw + 200px);
            }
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

export default PendaftaranAlAminGotTalent;
