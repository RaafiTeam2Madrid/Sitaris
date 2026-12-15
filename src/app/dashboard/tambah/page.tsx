'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';

export default function TambahKunjunganManualPage() {
  const router = useRouter();

  // State untuk master data (dropdown)
  const [instansiList, setInstansiList] = useState<any[]>([]);
  const [topikList, setTopikList] = useState<any[]>([]);

  // State untuk form input
  const [nama, setNama] = useState('');
  const [instansiId, setInstansiId] = useState('');
  const [topikId, setTopikId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cek sesi pengguna & ambil data instansi dan topik untuk pilihan dropdown
  useEffect(() => {
    const initPage = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profile?.role === 'PIMPINAN') {
        router.push('/dashboard');
        return;
      }

      const { data: instansi } = await supabase.from('instansi').select('*').order('nama');
      const { data: topik } = await supabase.from('topik').select('*').order('nama');

      if (instansi) setInstansiList(instansi);
      if (topik) setTopikList(topik);
    };

    initPage();
  }, [router]);

  // Fungsi simpan data ke database
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;
    setIsSubmitting(true);

    const { error } = await supabase.from('kunjungan').insert([
      {
        nama_perwakilan: nama.trim(),
        instansi_id: instansiId,
        topik_id: topikId,
        jalur_input: 'MANUAL', // Penanda khusus bahwa ini diinput petugas
        status_surat: 'tanpa', // Default
      },
    ]);

    setIsSubmitting(false);

    if (error) {
      alert('Gagal menambah kunjungan: ' + error.message);
    } else {
      alert('✅ Berhasil menambah kunjungan manual!');
      router.push('/dashboard');
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans selection:bg-blue-200 overflow-hidden">
      {/* Sidebar Terpusat */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-2xl mx-auto space-y-6">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-gray-200 text-xs font-bold transition-all active:scale-95 shadow-xs"
            >
              ← Kembali ke Dashboard
            </Link>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="border-b border-gray-100 pb-4 mb-6">
              <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                Tambah Kunjungan (Manual)
              </h1>
              <p className="text-slate-500 mt-1 text-sm">
                Gunakan form ini jika tamu tidak dapat memindai QR Code secara mandiri di lobi.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nama Lengkap Perwakilan Tamu
                </label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Contoh: Budi Santoso"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Instansi Asal
                </label>
                <select
                  required
                  value={instansiId}
                  onChange={(e) => setInstansiId(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="" disabled>
                    -- Pilih Instansi --
                  </option>
                  {instansiList.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Topik Kunjungan
                </label>
                <select
                  required
                  value={topikId}
                  onChange={(e) => setTopikId(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="" disabled>
                    -- Pilih Topik --
                  </option>
                  {topikList.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl px-4 py-3.5 mt-2 transition-all active:scale-[0.99] shadow-sm disabled:bg-blue-400 cursor-pointer"
              >
                {isSubmitting ? 'Menyimpan...' : '💾 Simpan Kunjungan'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}