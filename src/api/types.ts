export interface Unit {
  kode_unit: string;
  nama_unit: string;
  logo?: string;
  status?: number;
  keterangan?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface Testimonial {
  id: number;
  nama: string;
  testimoni: string;
  foto?: string | null;
  foto_url?: string | null;
  status?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PrestasiSiswa {
  id: number;
  nama_siswa: string;
  prestasi: string;
  tingkat: string;
  foto?: string | null;
  foto_url?: string | null;
  unit: {
    kode_unit: string;
    nama_unit: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface SebaranAlumni {
  id: number;
  nama_universitas: string;
  logo: string;
  logo_url: string;
  created_at?: string;
  updated_at?: string;
}

export interface ApiListResponse<T> {
  status: 'success' | 'error';
  count?: number;
  data: T[];
  message?: string;
}

export interface Visi {
  id: number;
  deskripsi: string;
  created_at?: string;
  updated_at?: string;
}

export interface Misi {
  id: number;
  judul: string;
  deskripsi: string;
  created_at?: string;
  updated_at?: string;
}

export interface VisiMisiResponse {
  status: 'success' | 'error';
  visi: Visi;
  misi: Misi[];
  misi_count: number;
  message?: string;
}

export interface ProgramUnggulan {
  id: number;
  nama_program: string;
  deskripsi: string;
  urutan: number;
  created_at: string;
  updated_at: string;
}

export interface ProgramUnggulanResponse {
  success: boolean;
  message: string;
  data: ProgramUnggulan[];
}

export interface PengaturanUmum {
  id: number;
  logo: string;
  background_login: string | null;
  nama_aplikasi: string;
  nama_sekolah: string;
  alamat_sekolah: string;
  telepon: string;
  email: string;
  website: string;
  facebook?: string | null;
  instagram?: string | null;
  youtube?: string | null;
  tiktok?: string | null;
  model_1?: string | null;
  model_2?: string | null;
  model_3?: string | null;
  model_4?: string | null;
  created_at: string;
  updated_at: string;
}

export interface GalleryAlbum {
  id: number;
  title: string;
  description?: string | null;
  cover_url?: string | null;
  photos_count?: number;
}

export interface GalleryPhoto {
  id: number;
  title?: string | null;
  url: string;
}

export interface GalleryAlbumDetail extends GalleryAlbum {
  photos: GalleryPhoto[];
}

export interface PengaturanUmumResponse {
  status: 'success' | 'error';
  data: PengaturanUmum;
  message?: string;
}

export interface Pengumuman {
  id: number;
  judul: string;
  isi: string;
  kategori?: string;
  tanggal?: string;
  lokasi?: string;
}

export interface PengumumanResponse {
  success: boolean;
  message: string;
  data: Pengumuman[];
}

export interface PilarPendidikan {
  id: number;
  nama_pilar: string;
  deskripsi?: string | null;
  urutan?: number;
  created_at?: string;
  updated_at?: string;
}

export interface PilarPendidikanResponse {
  success: boolean;
  message: string;
  data: PilarPendidikan[];
}