'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import LoggedInUserCard from '@/components/LoggedInUserCard';

const PROCESS_LABELS: Record<string, { label: string; style: string }> = {
  MENUNGGU_VERIFIKASI: {
    label: '1. Verifikasi Admin',
    style: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  DITUGASKAN: {
    label: '2. Proses / Notulen',
    style: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  MENUNGGU_APPROVAL: {
    label: '3. Approval Pimpinan',
    style: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  SELESAI: {
    label: 'Selesai',
    style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  DITOLAK: {
    label: 'Ditolak',
    style: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export default function DaftarKunjunganPage() {
  const router = useRouter();
  const [kunjunganList, setKunjunganList] = useState<any[]>([]);
  const [profilesMap, setProfilesMap] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      setCurrentUserId(user.id);

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profile) setUserRole(profile.role);

      // Ambil daftar profil untuk pemetaan nama petugas yang ditugaskan
      const { data: allProfiles } = await supabase
        .from('profiles')
        .select('id, nama_lengkap, email, jabatan');

      if (allProfiles) {
        const map: Record<string, any> = {};
        allProfiles.forEach((p) => {
          map[p.id] = p;
        });
        setProfilesMap(map);
      }

      // Ambil daftar kunjungan
      const { data } = await supabase
        .from('kunjungan')
        .select('*, instansi(nama), topik(nama), kunjungan_surat(nomor_surat)')
        .order('waktu_kunjungan', { ascending: false });

      if (data) setKunjunganList(data);
      setLoading(false);
    };

    fetchData();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const getNomorSurat = (item: any): string => {
    if (!item?.kunjungan_surat) return '-';
    if (Array.isArray(item.kunjungan_surat)) {
      return item.kunjungan_surat[0]?.nomor_surat || '-';
    }
    return item.kunjungan_surat.nomor_surat || '-';
  };

  const filteredList = useMemo(() => {
    return kunjunganList.filter((item) => {
      const currentProcess = item.status_proses || 'MENUNGGU_VERIFIKASI';

      if (statusFilter === 'TUGAS_SAYA') {
        if (item.assigned_to !== currentUserId) return false;
      } else if (statusFilter !== 'ALL') {
        if (currentProcess !== statusFilter) return false;
      }

      const keyword = searchQuery.toLowerCase();
      if (!keyword) return true;

      const namaTamu = (item.nama_perwakilan || '').toLowerCase();
      const instansi = (item.instansi?.nama || '').toLowerCase();
      const topik = (item.topik?.nama || '').toLowerCase();
      const nomorSurat = getNomorSurat(item).toLowerCase();

      return (
        namaTamu.includes(keyword) ||
        instansi.includes(keyword) ||
        topik.includes(keyword) ||
        nomorSurat.includes(keyword)
      );
    });
  }, [kunjunganList, statusFilter, searchQuery, currentUserId]);

  return (
    <div className="flex h-screen bg-gray-50 font-sans selection:bg-blue-200 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1e293b] text-white flex flex-col shadow-2xl z-20 shrink-0">
        <div className="p-6 flex items-center gap-3 border-b border-gray-700/50">
          <img
            src="/anri.png"
            alt="Logo ANRI"
            className="w-12 h-12 object-contain bg-white rounded-lg p-1 shadow-sm"
          />
          <div>
            <h2 className="font-bold text-sm tracking-wide">Arsip Nasional</h2>
            <p className="text-xs text-gray-400">Republik Indonesia</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 hover:bg-slate-700/80 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-gray-300 hover:text-white hover:translate-x-1"
          >
            <span>🏠</span> Home
          </Link>
          <Link
            href="/dashboard/kunjungan"
            className="flex items-center gap-3 bg-blue-600/20 text-blue-400 px-4 py-3 rounded-xl text-sm font-semibold shadow-inner border border-blue-500/20 transition-all duration-200"
          >
            <span>👥</span> Kunjungan
          </Link>
          {userRole === 'ADMIN' && (
            <>
              <Link
                href="/dashboard/users"
                className="flex items-center gap-3 hover:bg-slate-700/80 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-gray-300 hover:text-white hover:translate-x-1"
              >
                <span>🛡️</span> Manajemen User
              </Link>
              <Link
                href="/dashboard/master"
                className="flex items-center gap-3 hover:bg-slate-700/80 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-gray-300 hover:text-white hover:translate-x-1"
              >
                <span>📂</span> Master Data
              </Link>
            </>
          )}
        </nav>

        <LoggedInUserCard />

        <div className="p-4 border-t border-gray-700/50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 bg-slate-800 hover:bg-red-500 text-gray-300 hover:text-white px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 active:scale-95 cursor-pointer"
          >
            <span>🚪</span> Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-800 tracking-tight">
              Daftar & Alur Kunjungan Tamu
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Verifikasi surat masuk, penugasan tim, pengisian notulen, dan approval pimpinan
            </p>
          </div>

          {userRole !== 'PIMPINAN' && (
            <Link
              href="/dashboard/tambah"
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-sm active:scale-95 inline-flex items-center gap-2 self-start"
            >
              <span>➕</span> Catat Kunjungan
            </Link>
          )}
        </div>

        {/* Filter Bar & Search */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-xl">
              {[
                { key: 'ALL', label: `Semua (${kunjunganList.length})` },
                { key: 'TUGAS_SAYA', label: '📌 Tugas Saya' },
                { key: 'MENUNGGU_VERIFIKASI', label: '1. Verifikasi Admin' },
                { key: 'DITUGASKAN', label: '2. Proses Notulen' },
                { key: 'MENUNGGU_APPROVAL', label: '3. Approval Pimpinan' },
                { key: 'SELESAI', label: '✅ Selesai' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    statusFilter === tab.key
                      ? 'bg-white text-blue-600 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                🔍
              </span>
              <input
                type="text"
                placeholder="Cari tamu, instansi, topik, no. surat..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border border-gray-200 rounded-xl pl-10 pr-4 py-2 w-full xl:w-72 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-xs tracking-wider border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3.5">Waktu & Tamu</th>
                  <th className="px-4 py-3.5">Instansi & Topik</th>
                  <th className="px-4 py-3.5">Berkas Surat</th>
                  <th className="px-4 py-3.5">Tim Ditugaskan</th>
                  <th className="px-4 py-3.5">Tahap Proses</th>
                  <th className="px-4 py-3.5 text-center">Workspace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-gray-400">
                      Memuat data kunjungan...
                    </td>
                  </tr>
                ) : filteredList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-gray-400">
                      Tidak ada data kunjungan pada filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredList.map((item) => {
                    const nomorSurat = getNomorSurat(item);
                    const assignedUser = item.assigned_to ? profilesMap[item.assigned_to] : null;
                    const processKey = item.status_proses || 'MENUNGGU_VERIFIKASI';
                    const badge = PROCESS_LABELS[processKey] || PROCESS_LABELS.MENUNGGU_VERIFIKASI;

                    return (
                      <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-slate-800">{item.nama_perwakilan}</p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {new Date(item.waktu_kunjungan).toLocaleString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}{' '}
                            • {item.jumlah_rombongan} org
                          </p>
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-slate-700 text-xs sm:text-sm">
                            {item.instansi?.nama || '-'}
                          </p>
                          <p className="text-xs text-blue-600 font-medium mt-0.5">
                            {item.topik?.nama || '-'}
                          </p>
                        </td>

                        <td className="px-4 py-3.5">
                          {item.surat_url ? (
                            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg text-xs font-bold">
                              📄 Terlampir
                            </span>
                          ) : (
                            <span className="text-xs text-rose-500 font-semibold">Belum ada</span>
                          )}
                          {nomorSurat !== '-' && (
                            <p className="font-mono text-[11px] text-slate-500 mt-1">{nomorSurat}</p>
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          {assignedUser ? (
                            <div>
                              <p className="text-xs font-bold text-slate-800">
                                {assignedUser.nama_lengkap || assignedUser.email}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {assignedUser.jabatan || 'Tim Pelaksana'}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 italic">Belum ditugaskan</span>
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold border whitespace-nowrap ${badge.style}`}
                          >
                            {badge.label}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-center">
                          <Link
                            href={`/dashboard/kunjungan/${item.id}`}
                            className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg font-bold text-xs transition-all active:scale-95 shadow-xs"
                          >
                            Buka Sesi →
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}