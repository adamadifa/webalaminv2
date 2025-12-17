// Daftar endpoint API terpusat
// Contoh penggunaan: endpoints.auth.login

const endpoints = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    registerSiswa: '/auth/register-siswa', // Untuk registrasi siswa
    logout: '/auth/logout',
    profile: '/auth/profile',
  },
  unit: {
    list: '/unit',
  },
  user: {
    list: '/user',
    detail: (id: string | number) => `/user/${id}`,
  },
  publicPosts: {
    getLastPostHomepage: '/public/posts/getlastposthomepage',
    getPostHomepage:'/public/posts/getposthomepage',
    getDetail: (slug: string) => `/public/posts/${slug}`,
    getRandomPost: '/public/posts/getrandompost',
    getAllPosts: (page = 1) => `/public/posts?page=${page}`,
  },
  testimonials: {
    getAll: '/public/testimonials',
  },
  prestasiSiswa: {
    getAll: '/public/prestasi-siswa',
  },
  publicAlumni: {
    getSebaran: '/public/sebaran-alumni',
  },
  publicVisiMisi: {
    getVisiMisi: '/public/visi-misi',
  },
  publicPages: {
    getTentangPesantren: '/public/pages/tentang-pesantren',
  },
  publicProgramUnggulan: {
    getAll: '/public/program-unggulan',
  },
  publicKaryawan: {
    getAktif: '/karyawan/aktif',
  },
  publicPengaturanUmum: {
    getPengaturanUmum: '/public/pengaturan-umum',
  },
  publicGallery: {
    getAlbums: '/public/gallery/albums',
    getAlbumDetail: (id: number | string) => `/public/gallery/albums/${id}`,
  },
  publicPengumuman: {
    // baseURL sudah mengandung /api, jadi path tanpa leading slash
    getTerbaru: 'pengumuman/terbaru',
  },
  publicPilarPendidikan: {
    getAll: 'public/pilar-pendidikan',
  },

  
  pendaftaronline: {
    profilependaftar: (id: string | number) => `/pendaftaranonline/${id}`,
    updateProfile: (id: string | number) => `/pendaftaranonline/${id}/update`,
    updateFoto: (no_register: string) => `/pendaftaranonline/${no_register}/update-foto`,
    konfirmasiPembayaran: '/pendaftaranonline/konfirmasi-pembayaran',
    getKonfirmasiPembayaran: '/pendaftaranonline/getkonfirmasipembayaran',
    deletePembayaran: '/pendaftaranonline/delete-pembayaran',
  },
  alamingottalent: {
    register: '/pendaftaran-got-talent/register',
    login: '/pendaftaran-got-talent/login',
    getProfile: '/pendaftaran-got-talent/my-pendaftaran', // Endpoint untuk mendapatkan data user yang sedang login
    getJenjang: '/public/jenjang-pendidikan',
    getPerlombaan: '/public/perlombaan',
    konfirmasiPembayaran: '/pendaftaran-got-talent/konfirmasi-pembayaran',
    getKonfirmasiPembayaran: '/pendaftaran-got-talent/get-konfirmasi-pembayaran',
  },
  // Tambahkan endpoint lain sesuai kebutuhan
};

export default endpoints;
