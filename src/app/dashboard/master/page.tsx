'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

export default function MasterDataPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [instansiList, setInstansiList] = useState<any[]>([]);
  const [topikList, setTopikList] = useState<any[]>([]);

  const [newInstansi, setNewInstansi] = useState('');
  const [newTopik, setNewTopik] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    const { data: dataInstansi } = await supabase
      .from('instansi')
      .select('*')
      .order('nama');
    if (dataInstansi) setInstansiList(dataInstansi);

    const { data: dataTopik } = await supabase
      .from('topik')
      .select('*')
      .order('nama');
    if (dataTopik) setTopikList(dataTopik);
  };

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

      if (profile?.role !== 'ADMIN') {
        router.push('/dashboard');
        return;
      }

      await fetchData();
      setLoading(false);
    };

    initPage();
  }, [router]);

  // --- FUNGSI TAMBAH DATA ---
  const handleAddInstansi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInstansi.trim()) return;
    setIsSubmitting(true);

    const { error } = await supabase
      .from('instansi')
      .insert([{ nama: newInstansi.trim() }]);
    setIsSubmitting(false);

    if (error) {
      alert('Gagal menambah instansi: ' + error.message);
    } else {
      setNewInstansi('');
      fetchData();
    }
  };

  const handleAddTopik = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopik.trim()) return;
    setIsSubmitting(true);

    const { error } = await supabase
      .from('topik')
      .insert([{ nama: newTopik.trim() }]);
    setIsSubmitting(false);

    if (error) {
      alert('Gagal menambah topik: ' + error.message);
    } else {
      setNewTopik('');
      fetchData();
    }
  };

  // --- FUNGSI HAPUS DATA ---
  const handleDeleteInstansi = async (id: string, nama: string) => {
    if (!confirm(`Yakin ingin menghapus instansi "${nama}"?`)) return;
    const { error } = await supabase.from('instansi').delete().eq('id', id);
    if (error) {
      alert('Gagal menghapus (mungkin instansi ini sedang dipakai di data kunjungan)');
    } else {
      fetchData();
    }
  };

  const handleDeleteTopik = async (id: string, nama: string) => {
    if (!confirm(`Yakin ingin menghapus topik "${nama}"?`)) return;
    const { error } = await supabase.from('topik').delete().eq('id', id);
    if (error) {
      alert('Gagal menghapus (mungkin topik ini sedang dipakai di data kunjungan)');
    } else {
      fetchData();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans selection:bg-blue-200 overflow-hidden">
      {/* Sidebar Terpusat */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto space-y-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-800 tracking-tight">
            Manajemen Master Data
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Kelola daftar pilihan Instansi dan Topik Kunjungan pada formulir tamu
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bagian Instansi */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800">🏢 Data Instansi</h2>
                <p className="text-xs text-slate-400">Daftar lembaga/instansi asal tamu</p>
              </div>
              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold px-3 py-1 rounded-full">
                {instansiList.length} Instansi
              </span>
            </div>

            <form onSubmit={handleAddInstansi} className="flex gap-2">
              <input
                type="text"
                value={newInstansi}
                onChange={(e) => setNewInstansi(e.target.value)}
                placeholder="Nama instansi baru..."
                className="flex-1 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <button
                disabled={isSubmitting}
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95 cursor-pointer shrink-0"
              >
                + Tambah
              </button>
            </form>

            <div className="h-96 overflow-y-auto border border-gray-100 rounded-xl">
              <table className="w-full text-left text-sm text-gray-600">
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr>
                      <td className="px-4 py-8 text-center text-gray-400 text-xs">
                        Memuat data instansi...
                      </td>
                    </tr>
                  ) : instansiList.length === 0 ? (
                    <tr>
                      <td className="px-4 py-8 text-center text-gray-400 text-xs">
                        Belum ada data instansi.
                      </td>
                    </tr>
                  ) : (
                    instansiList.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 font-medium text-slate-800">{item.nama}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleDeleteInstansi(item.id, item.nama)}
                            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bagian Topik */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800">🏷️ Data Topik Kunjungan</h2>
                <p className="text-xs text-slate-400">Kategori layanan atau tujuan kunjungan</p>
              </div>
              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold px-3 py-1 rounded-full">
                {topikList.length} Topik
              </span>
            </div>

            <form onSubmit={handleAddTopik} className="flex gap-2">
              <input
                type="text"
                value={newTopik}
                onChange={(e) => setNewTopik(e.target.value)}
                placeholder="Topik kunjungan baru..."
                className="flex-1 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <button
                disabled={isSubmitting}
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95 cursor-pointer shrink-0"
              >
                + Tambah
              </button>
            </form>

            <div className="h-96 overflow-y-auto border border-gray-100 rounded-xl">
              <table className="w-full text-left text-sm text-gray-600">
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr>
                      <td className="px-4 py-8 text-center text-gray-400 text-xs">
                        Memuat data topik...
                      </td>
                    </tr>
                  ) : topikList.length === 0 ? (
                    <tr>
                      <td className="px-4 py-8 text-center text-gray-400 text-xs">
                        Belum ada data topik.
                      </td>
                    </tr>
                  ) : (
                    topikList.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 font-medium text-slate-800">{item.nama}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleDeleteTopik(item.id, item.nama)}
                            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}