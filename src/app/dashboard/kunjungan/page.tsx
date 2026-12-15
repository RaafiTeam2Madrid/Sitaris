'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';

const PROCESS_LABELS: Record<string, { label: string; style: string }> = {
  MENUNGGU_VERIFIKASI: {
    label: '1. Verifikasi Admin',
    style: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  DITUGASKAN: {
    label: '2. Proses / Notulen',
    style: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  MENUNGGU_APPROVAL: {
    label: '3. Approval Pimpinan',
    style: 'bg-slate-900 text-white border-slate-800',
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

// Ikon Garis Monokrom (Selaras dengan Sidebar & Beranda)
function PlusIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function ClipboardListIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect width="8" height="4" x="8" y="2" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M12 11h4" />
      <path d="M12 16h4" />
      <path d="M8 11h.01" />
      <path d="M8 16h.01" />
    </svg>
  );
}

function CheckCircleIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function SearchIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function FileTextIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}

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

      const { data } = await supabase
        .from('kunjungan')
        .select('*, instansi(nama), topik(nama), kunjungan_surat(nomor_surat)')
        .order('waktu_kunjungan', { ascending: false });

      if (data) setKunjunganList(data);
      setLoading(false);
    };

    fetchData();
  }, [router]);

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

  const filterTabs = [
    { key: 'ALL', label: `Semua (${kunjunganList.length})` },
    { key: 'TUGAS_SAYA', label: 'Tugas Saya', icon: ClipboardListIcon },
    { key: 'MENUNGGU_VERIFIKASI', label: '1. Verifikasi Admin' },
    { key: 'DITUGASKAN', label: '2. Proses Notulen' },
    { key: 'MENUNGGU_APPROVAL', label: '3. Approval Pimpinan' },
    { key: 'SELESAI', label: 'Selesai', icon: CheckCircleIcon },
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans selection:bg-blue-200 overflow-hidden">
      {/* Sidebar Terpusat */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
              Daftar & Alur Kunjungan Tamu
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Verifikasi surat masuk, penugasan tim, pengisian notulen, dan approval pimpinan
            </p>
          </div>

          {userRole !== 'PIMPINAN' && (
            <Link
              href="/dashboard/tambah"
              className="group bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-xs hover:shadow-md hover:shadow-blue-600/20 active:scale-95 inline-flex items-center gap-2 self-start"
            >
              <PlusIcon className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
              Catat Kunjungan
            </Link>
          )}
        </div>

        {/* Filter Bar & Search */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 p-6">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-xl">
              {filterTabs.map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      statusFilter === tab.key
                        ? 'bg-white text-blue-600 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {IconComponent && <IconComponent className="w-3.5 h-3.5" />}
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <SearchIcon className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Cari tamu, instansi, topik, no. surat..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border border-slate-200 rounded-xl pl-10 pr-4 py-2 w-full xl:w-72 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-xs tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3.5">Waktu & Tamu</th>
                  <th className="px-4 py-3.5">Instansi & Topik</th>
                  <th className="px-4 py-3.5">Berkas Surat</th>
                  <th className="px-4 py-3.5">Tim Ditugaskan</th>
                  <th className="px-4 py-3.5">Tahap Proses</th>
                  <th className="px-4 py-3.5 text-center">Workspace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-slate-400">
                      Memuat data kunjungan...
                    </td>
                  </tr>
                ) : filteredList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-slate-400">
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
                            <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-lg text-xs font-bold">
                              <FileTextIcon className="w-3.5 h-3.5" />
                              Terlampir
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 font-semibold">Belum ada</span>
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