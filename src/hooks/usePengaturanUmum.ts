import { useState, useEffect } from 'react';
import api from '@/api/axios';
import endpoints from '@/api/endpoints';
import { PengaturanUmum, PengaturanUmumResponse } from '@/api/types';

export const usePengaturanUmum = () => {
  const [pengaturan, setPengaturan] = useState<PengaturanUmum | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPengaturan = async () => {
      try {
        setLoading(true);
        const response = await api.get<PengaturanUmumResponse>(
          endpoints.publicPengaturanUmum.getPengaturanUmum
        );
        
        if (response.data.status === 'success' && response.data.data) {
          setPengaturan(response.data.data);
          setError(null);
        } else {
          setError('Gagal mengambil data pengaturan');
        }
      } catch (err: any) {
        console.error('Error fetching pengaturan umum:', err);
        setError(err.response?.data?.message || 'Terjadi kesalahan saat mengambil data pengaturan');
      } finally {
        setLoading(false);
      }
    };

    fetchPengaturan();
  }, []);

  return { pengaturan, loading, error };
};


