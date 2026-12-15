'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const TOPIC_COLORS = ['#1e3a8a', '#2563eb', '#0284c7', '#38bdf8', '#475569', '#94a3b8'];

// Kumpulan Ikon Garis Monokrom (Selaras dengan Sidebar)
function QrCodeIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect width="5" height="5" x="3" y="3" rx="1" />
      <rect width="5" height="5" x="16" y="3" rx="1" />
      <rect width="5" height="5" x="3" y="16" rx="1" />
      <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
      <path d="M21 21v.01" />
      <path d="M12 7v3a2 2 0 0 1-2 2H7" />
      <path d="M3 12h.01" />
      <path d="M12 3h.01" />
      <path d="M12 16v.01" />
      <path d="M16 12h1" />
      <path d="M21 12v.01" />
      <path d="M12 21v-1" />
    </svg>
  );
}

function PlusIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function UsersIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function CalendarIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h18" />
    </svg>
  );
}

function ClockIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function CheckCircleIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function FileTextIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}

function ShieldCheckIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function AwardIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  );
}

function BellIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function ClipboardListIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect width="8" height="4" x="8" y="2" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M12 11h4" />
      <path d="M12 16h4" />
      <path d="M8 11h.01" />
      <path d="M8 16h.01" />
    </svg>
  );
}

function CopyIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect width="14" height="14" x="8" y="8" rx="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

function CheckIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [kunjunganList, setKunjunganList] = useState<any[]>([]);
  const [profilesMap, setProfilesMap] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [currentUserProfile, setCurrentUserProfile] = useState<any>(null);
  const [pendingUsersCount, setPendingUsersCount] = useState(0);

  const [trendRange, setTrendRange] = useState<7 | 14 | 30>(7);
  const [showQrModal, setShowQrModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [publicFormUrl, setPublicFormUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setPublicFormUrl(`${window.location.origin}/`);
    }

    const fetchDashboardData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profile) {
        setUserRole(profile.role);
        setCurrentUserProfile(profile);

        if (profile.role === 'ADMIN') {
          const { count } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .eq('status_akun', 'PENDING');
          setPendingUsersCount(count || 0);
        }
      }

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

    fetchDashboardData();
  }, [router]);

  const handleToggleAvailability = async () => {
    if (!currentUserProfile) return;
    const nextStatus = !currentUserProfile.is_available;
    const { error } = await supabase
      .from('profiles')
      .update({
        is_available: nextStatus,
        busy_until: nextStatus ? null : currentUserProfile.busy_until,
        busy_note: nextStatus ? null : currentUserProfile.busy_note,
      })
      .eq('id', currentUserProfile.id);

    if (!error) {
      setCurrentUserProfile({
        ...currentUserProfile,
        is_available: nextStatus,
        busy_until: nextStatus ? null : currentUserProfile.busy_until,
        busy_note: nextStatus ? null : currentUserProfile.busy_note,
      });
    }
  };

  const handleCopyFormLink = () => {
    if (!publicFormUrl) return;
    navigator.clipboard.writeText(publicFormUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const getNomorSurat = (item: any): string => {
    if (!item?.kunjungan_surat) return '-';
    if (Array.isArray(item.kunjungan_surat)) {
      return item.kunjungan_surat[0]?.nomor_surat || '-';
    }
    return item.kunjungan_surat.nomor_surat || '-';
  };

  const stats = useMemo(() => {
    const todayStr = new Date().toDateString();
    let hariIni = 0;
    let menungguSurat = 0;
    let suratSelesai = 0;
    let totalRombongan = 0;
    let selesaiTotal = 0;

    kunjunganList.forEach((item) => {
      const itemDate = new Date(item.waktu_kunjungan).toDateString();
      if (itemDate === todayStr) hariIni += 1;

      if (item.status_surat === 'ada') {
        suratSelesai += 1;
      } else {
        menungguSurat += 1;
      }

      if (item.status_proses === 'SELESAI') {
        selesaiTotal += 1;
      }

      totalRombongan += Number(item.jumlah_rombongan) || 1;
    });

    return {
      totalKunjungan: kunjunganList.length,
      hariIni,
      menungguSurat,
      suratSelesai,
      totalRombongan,
      selesaiTotal,
    };
  }, [kunjunganList]);

  const userTaskData = useMemo(() => {
    if (!currentUserProfile?.id) {
      return { activeTasks: [], waitingApproval: [], completedTasks: [], allMyTasks: [] };
    }

    const myId = currentUserProfile.id;
    const allMyTasks = kunjunganList.filter((item) => item.assigned_to === myId);
    const activeTasks = allMyTasks.filter((item) => {
      const st = item.status_proses || 'DITUGASKAN';
      return st !== 'SELESAI' && st !== 'DITOLAK' && st !== 'MENUNGGU_APPROVAL';
    });
    const waitingApproval = allMyTasks.filter(
      (item) => item.status_proses === 'MENUNGGU_APPROVAL'
    );
    const completedTasks = allMyTasks.filter((item) => item.status_proses === 'SELESAI');

    return { activeTasks, waitingApproval, completedTasks, allMyTasks };
  }, [kunjunganList, currentUserProfile]);

  const pimpinanApprovalQueue = useMemo(() => {
    return kunjunganList.filter((item) => item.status_proses === 'MENUNGGU_APPROVAL');
  }, [kunjunganList]);

  const adminActionQueue = useMemo(() => {
    return kunjunganList.filter((item) => {
      const st = item.status_proses || 'MENUNGGU_VERIFIKASI';
      if (st === 'SELESAI' || st === 'DITOLAK') return false;
      return st === 'MENUNGGU_VERIFIKASI' || !item.assigned_to;
    });
  }, [kunjunganList]);

  const trendData = useMemo(() => {
    const result: { tanggal: string; jumlah: number }[] = [];
    const now = new Date();

    for (let i = trendRange - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateKey = d.toDateString();
      const label = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

      const count = kunjunganList.filter(
        (item) => new Date(item.waktu_kunjungan).toDateString() === dateKey
      ).length;

      result.push({ tanggal: label, jumlah: count });
    }

    return result;
  }, [kunjunganList, trendRange]);

  const topikStats = useMemo(() => {
    const map: Record<string, number> = {};
    kunjunganList.forEach((item) => {
      const namaTopik = item.topik?.nama || 'Lainnya';
      map[namaTopik] = (map[namaTopik] || 0) + 1;
    });

    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [kunjunganList]);

  const topInstansi = useMemo(() => {
    const map: Record<string, number> = {};
    kunjunganList.forEach((item) => {
      const namaInstansi = item.instansi?.nama || 'Umum / Pribadi';
      map[namaInstansi] = (map[namaInstansi] || 0) + 1;
    });

    return Object.entries(map)
      .map(([nama, jumlah]) => ({ nama, jumlah }))
      .sort((a, b) => b.jumlah - a.jumlah)
      .slice(0, 5);
  }, [kunjunganList]);

  const pendingSuratList = useMemo(() => {
    return kunjunganList.filter((item) => item.status_surat !== 'ada').slice(0, 5);
  }, [kunjunganList]);

  const recentKunjungan = useMemo(() => {
    if (userRole === 'USER' && userTaskData.allMyTasks.length > 0) {
      return userTaskData.allMyTasks.slice(0, 5);
    }
    return kunjunganList.slice(0, 5);
  }, [kunjunganList, userRole, userTaskData.allMyTasks]);

  const isAdmin = userRole === 'ADMIN';
  const isPimpinan = userRole === 'PIMPINAN';
  const isUser = userRole === 'USER';

  return (
    <div className="flex h-screen bg-slate-50 font-sans selection:bg-blue-200 overflow-hidden">
      {/* Sidebar Terpusat */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto space-y-6">
        {/* Header Dinamis Berdasarkan Role */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
                {isPimpinan
                  ? 'Dashboard Eksekutif Pimpinan'
                  : isUser
                  ? 'Workspace Tugas & Kunjungan'
                  : 'Pusat Kendali Admin Dukman'}
              </h1>
              {userRole && (
                <span className="px-2.5 py-0.5 rounded-lg text-xs font-extrabold uppercase tracking-wider bg-slate-900 text-white border border-slate-800">
                  {userRole}
                </span>
              )}
            </div>
            <p className="text-slate-500 text-sm mt-1">
              {isPimpinan
                ? 'Ringkasan performa layanan tamu dan antrean approval notulen kunjungan'
                : isUser
                ? `Halo ${
                    currentUserProfile?.nama_lengkap || 'Rekan Tim'
                  }, pantau tugas pendampingan yang di-assign ke kamu di sini`
                : 'Kelola verifikasi surat tamu, penugasan tim pelaksana, dan analitik kunjungan ANRI'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {currentUserProfile && (
              <button
                onClick={handleToggleAvailability}
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm border transition-all duration-200 active:scale-95 flex items-center gap-2 cursor-pointer ${
                  currentUserProfile.is_available
                    ? 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                    : 'bg-slate-900 text-white border-slate-800 hover:bg-slate-800'
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    currentUserProfile.is_available
                      ? 'bg-emerald-500 animate-pulse'
                      : 'bg-blue-400'
                  }`}
                />
                {currentUserProfile.is_available
                  ? 'Status: Tersedia'
                  : `Status: Bertugas${
                      currentUserProfile.busy_until ? ` s.d. ${currentUserProfile.busy_until}` : ''
                    }`}
              </button>
            )}

            <button
              onClick={() => setShowQrModal(true)}
              className="group bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-blue-300 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 shadow-xs hover:shadow-sm active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <QrCodeIcon className="w-4 h-4 text-slate-600 group-hover:text-blue-600 transition-colors" />
              QR Form Tamu
            </button>

            {!isPimpinan && (
              <Link
                href="/dashboard/tambah"
                className="group bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 shadow-xs hover:shadow-md hover:shadow-blue-600/20 active:scale-95 flex items-center gap-2"
              >
                <PlusIcon className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
                Catat Kunjungan
              </Link>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* BLOK PRIORITAS 1: UI KHUSUS USER                          */}
        {/* ========================================================= */}
        {isUser && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <ClipboardListIcon className="w-5 h-5 text-blue-600" />
                  Tugas Kunjungan Saya
                </h2>
                <p className="text-xs text-slate-500">
                  Klik sesi kunjungan di bawah untuk mengisi notulen, rencana tindak lanjut, dan foto rapat
                </p>
              </div>
              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-extrabold px-3 py-1 rounded-full self-start">
                {userTaskData.activeTasks.length} Tugas Aktif
              </span>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400 py-4">Memuat daftar tugas kamu...</p>
            ) : userTaskData.activeTasks.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Tidak ada tugas kunjungan yang tertunda
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Semua penugasan kamu sudah selesai atau sedang menunggu approval Pimpinan.
                  </p>
                </div>
                <Link
                  href="/dashboard/kunjungan"
                  className="text-xs font-bold text-blue-600 bg-white border border-slate-200 px-3.5 py-2 rounded-lg hover:border-blue-300 transition-colors self-start"
                >
                  Lihat Semua Kunjungan →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {userTaskData.activeTasks.map((task) => {
                  const hasRevisionNote = Boolean(task.catatan_pimpinan);
                  return (
                    <Link
                      key={task.id}
                      href={`/dashboard/kunjungan/${task.id}`}
                      className="group block p-4 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50/70 hover:bg-blue-50/30 transition-all duration-200"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-extrabold uppercase border ${
                            hasRevisionNote
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                          }`}
                        >
                          {hasRevisionNote ? 'Perlu Revisi Pimpinan' : 'Perlu Notulen'}
                        </span>
                        <span className="text-[11px] font-medium text-slate-400">
                          {new Date(task.waktu_kunjungan).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      <p className="font-bold text-slate-800 text-sm group-hover:text-blue-700 transition-colors">
                        {task.nama_perwakilan} ({task.jumlah_rombongan} org)
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5 truncate">
                        {task.instansi?.nama || 'Umum / Pribadi'} • {task.topik?.nama || '-'}
                      </p>

                      {hasRevisionNote && (
                        <p className="mt-2 text-[11px] text-rose-700 bg-rose-50/80 border border-rose-200 rounded-lg px-2.5 py-1.5 line-clamp-1">
                          Catatan Pimpinan: &ldquo;{task.catatan_pimpinan}&rdquo;
                        </p>
                      )}

                      <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold text-blue-600">
                        <span>Buka Ruang Kerja Notulen</span>
                        <span className="transition-transform duration-200 group-hover:translate-x-1">
                          Kerjakan →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* BLOK PRIORITAS 2: UI KHUSUS PIMPINAN                      */}
        {/* ========================================================= */}
        {isPimpinan && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <AwardIcon className="w-5 h-5 text-blue-600" />
                  Antrean Menunggu Approval Pimpinan
                </h2>
                <p className="text-xs text-slate-500">
                  Hasil notulen dan dokumentasi rapat dari tim pelaksana yang siap ditinjau
                </p>
              </div>
              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-extrabold px-3 py-1 rounded-full self-start">
                {pimpinanApprovalQueue.length} Menunggu Persetujuan
              </span>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400 py-4">Memuat antrean approval...</p>
            ) : pimpinanApprovalQueue.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-5">
                <p className="text-sm font-bold text-slate-800">
                  Semua laporan kunjungan sudah selesai ditinjau
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Belum ada pengajuan notulen baru yang menunggu persetujuan akhir.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pimpinanApprovalQueue.map((item) => {
                  const handler = item.assigned_to ? profilesMap[item.assigned_to] : null;
                  return (
                    <Link
                      key={item.id}
                      href={`/dashboard/kunjungan/${item.id}`}
                      className="group block p-4 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50/70 hover:bg-blue-50/30 transition-all duration-200"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-extrabold uppercase bg-blue-50 text-blue-700 border border-blue-200">
                          Siap Approval
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {new Date(item.waktu_kunjungan).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      <p className="font-bold text-slate-800 text-sm group-hover:text-blue-700 transition-colors">
                        {item.instansi?.nama || item.nama_perwakilan}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Perwakilan: {item.nama_perwakilan} • Topik: {item.topik?.nama || '-'}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1.5">
                        Disusun oleh:{' '}
                        <span className="font-bold text-slate-700">
                          {handler?.nama_lengkap || handler?.email || 'Tim Pelaksana'}
                        </span>
                      </p>

                      <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold text-blue-600">
                        <span>Periksa Notulen & Beri Keputusan</span>
                        <span className="transition-transform duration-200 group-hover:translate-x-1">
                          Tinjau →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* BLOK PRIORITAS 3: UI KHUSUS ADMIN                         */}
        {/* ========================================================= */}
        {isAdmin && (
          <div className="space-y-4">
            {pendingUsersCount > 0 && (
              <div className="bg-slate-900 text-white rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0">
                    <BellIcon className="w-4 h-4 text-blue-400" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">
                      Ada {pendingUsersCount} pendaftaran akun baru menunggu aktivasi
                    </p>
                    <p className="text-xs text-slate-300">
                      Setujui akun baru dan tentukan rolenya agar anggota bisa mulai ditugaskan.
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard/users"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all active:scale-95 self-start sm:self-center shrink-0"
                >
                  Kelola Akun Baru →
                </Link>
              </div>
            )}

            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <ShieldCheckIcon className="w-5 h-5 text-blue-600" />
                    Antrean Verifikasi & Penugasan Tim
                  </h2>
                  <p className="text-xs text-slate-500">
                    Kunjungan yang perlu verifikasi berkas surat atau belum di-assign ke anggota tim
                  </p>
                </div>
                <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-extrabold px-3 py-1 rounded-full self-start">
                  {adminActionQueue.length} Perlu Tindakan
                </span>
              </div>

              {loading ? (
                <p className="text-xs text-slate-400 py-4">Memuat antrean verifikasi...</p>
              ) : adminActionQueue.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-5">
                  <p className="text-sm font-bold text-slate-800">
                    Semua kunjungan masuk sudah diverifikasi dan ditugaskan ke tim
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {adminActionQueue.slice(0, 6).map((item) => {
                    const needsVerify =
                      (item.status_proses || 'MENUNGGU_VERIFIKASI') === 'MENUNGGU_VERIFIKASI';
                    return (
                      <Link
                        key={item.id}
                        href={`/dashboard/kunjungan/${item.id}`}
                        className="group block p-4 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50/70 hover:bg-blue-50/30 transition-all duration-200"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-extrabold uppercase border ${
                              needsVerify
                                ? 'bg-slate-200/80 text-slate-800 border-slate-300'
                                : 'bg-blue-50 text-blue-700 border-blue-200'
                            }`}
                          >
                            {needsVerify ? '1. Perlu Verifikasi Surat' : '2. Belum Di-assign Tim'}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {new Date(item.waktu_kunjungan).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <p className="font-bold text-slate-800 text-sm group-hover:text-blue-700">
                          {item.nama_perwakilan} ({item.jumlah_rombongan} org)
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5 truncate">
                          {item.instansi?.nama || 'Umum'} • {item.topik?.nama || '-'}
                        </p>

                        <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold text-blue-600">
                          <span>Buka Panel Verifikasi & Penugasan</span>
                          <span className="transition-transform duration-200 group-hover:translate-x-1">
                            Proses →
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 4 KPI CARDS (IKON GARIS MONOKROM SERAGAM)                 */}
        {/* ========================================================= */}
        {isUser ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <div className="group bg-[#0f172a] text-white rounded-2xl p-6 shadow-sm transition-all duration-300 hover:-translate-y-1">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-4xl font-extrabold tracking-tight">
                    {loading ? '...' : userTaskData.activeTasks.length}
                  </p>
                  <p className="text-slate-300 text-sm font-medium mt-1">Tugas Aktif Saya</p>
                </div>
                <span className="bg-slate-800 text-blue-400 p-2.5 rounded-xl">
                  <FileTextIcon className="w-5 h-5" />
                </span>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-800 text-xs text-blue-300 font-medium">
                Perlu diisi notulen & dokumentasi
              </p>
            </div>

            <div className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-200">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-4xl font-extrabold text-blue-600 tracking-tight">
                    {loading ? '...' : userTaskData.waitingApproval.length}
                  </p>
                  <p className="text-slate-600 text-sm font-semibold mt-1">Menunggu Approval</p>
                </div>
                <span className="bg-blue-50 text-blue-600 p-2.5 rounded-xl">
                  <ClockIcon className="w-5 h-5" />
                </span>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                Sudah diajukan ke Pimpinan
              </p>
            </div>

            <div className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-200">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-4xl font-extrabold text-slate-800 tracking-tight">
                    {loading ? '...' : userTaskData.completedTasks.length}
                  </p>
                  <p className="text-slate-600 text-sm font-semibold mt-1">Tugas Selesai</p>
                </div>
                <span className="bg-slate-100 text-slate-700 p-2.5 rounded-xl">
                  <CheckCircleIcon className="w-5 h-5" />
                </span>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                Dari total {userTaskData.allMyTasks.length} penugasan kamu
              </p>
            </div>

            <div className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-200">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-4xl font-extrabold text-blue-600 tracking-tight">
                    {loading ? '...' : stats.hariIni}
                  </p>
                  <p className="text-slate-600 text-sm font-semibold mt-1">Tamu Kantor Hari Ini</p>
                </div>
                <span className="bg-blue-50 text-blue-600 p-2.5 rounded-xl">
                  <CalendarIcon className="w-5 h-5" />
                </span>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                Total akumulasi: {stats.totalKunjungan} kunjungan
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <div className="group bg-[#0f172a] text-white rounded-2xl p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full transition-transform duration-500 group-hover:scale-150" />
              <div className="flex justify-between items-start relative z-10">
                <div>
                  <p className="text-4xl font-extrabold tracking-tight">
                    {loading ? '...' : stats.totalKunjungan}
                  </p>
                  <p className="text-slate-300 text-sm font-medium mt-1">Total Kunjungan</p>
                </div>
                <span className="bg-slate-800 text-blue-400 p-2.5 rounded-xl">
                  <UsersIcon className="w-5 h-5" />
                </span>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-blue-300 font-medium relative z-10">
                <span>Total {loading ? '...' : stats.totalRombongan} orang tamu</span>
                <span className="bg-blue-500/20 px-2 py-0.5 rounded-md">Akumulasi</span>
              </div>
            </div>

            <div className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-200">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-4xl font-extrabold text-blue-600 tracking-tight">
                    {loading ? '...' : stats.hariIni}
                  </p>
                  <p className="text-slate-600 text-sm font-semibold mt-1">Hari Ini</p>
                </div>
                <span className="bg-blue-50 text-blue-600 p-2.5 rounded-xl">
                  <CalendarIcon className="w-5 h-5" />
                </span>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                {new Date().toLocaleDateString('id-ID', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>

            {isPimpinan ? (
              <Link
                href="/dashboard/kunjungan"
                className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 block"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-4xl font-extrabold text-blue-600 tracking-tight">
                      {loading ? '...' : pimpinanApprovalQueue.length}
                    </p>
                    <p className="text-slate-600 text-sm font-semibold mt-1">Perlu Approval</p>
                  </div>
                  <span className="bg-blue-50 text-blue-600 p-2.5 rounded-xl">
                    <AwardIcon className="w-5 h-5" />
                  </span>
                </div>
                <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-blue-600 font-semibold flex items-center justify-between">
                  <span>Notulen siap ditinjau</span>
                  <span>→</span>
                </p>
              </Link>
            ) : (
              <Link
                href="/dashboard/kunjungan"
                className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 block"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-4xl font-extrabold text-slate-800 tracking-tight">
                      {loading ? '...' : stats.menungguSurat}
                    </p>
                    <p className="text-slate-600 text-sm font-semibold mt-1">Menunggu Surat</p>
                  </div>
                  <span className="bg-slate-100 text-slate-700 p-2.5 rounded-xl">
                    <ClockIcon className="w-5 h-5" />
                  </span>
                </div>
                <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-blue-600 font-semibold flex items-center justify-between">
                  <span>Status mepet / tanpa surat</span>
                  <span className="transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </p>
              </Link>
            )}

            <div className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-200">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-4xl font-extrabold text-slate-800 tracking-tight">
                    {loading ? '...' : isPimpinan ? stats.selesaiTotal : stats.suratSelesai}
                  </p>
                  <p className="text-slate-600 text-sm font-semibold mt-1">
                    {isPimpinan ? 'Sesi Selesai' : 'Surat Selesai'}
                  </p>
                </div>
                <span className="bg-blue-50 text-blue-600 p-2.5 rounded-xl">
                  <CheckCircleIcon className="w-5 h-5" />
                </span>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                {stats.totalKunjungan > 0
                  ? `${Math.round(
                      ((isPimpinan ? stats.selesaiTotal : stats.suratSelesai) /
                        stats.totalKunjungan) *
                        100
                    )}% dari total kunjungan`
                  : 'Belum ada data kunjungan'}
              </p>
            </div>
          </div>
        )}

        {/* Row 2: Tren Kunjungan + Proporsi Topik */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Tren Kunjungan</h2>
                <p className="text-xs text-slate-400">
                  Grafik frekuensi kedatangan tamu dalam {trendRange} hari terakhir
                </p>
              </div>

              <div className="inline-flex bg-slate-100 p-1 rounded-xl self-start">
                {([7, 14, 30] as const).map((days) => (
                  <button
                    key={days}
                    onClick={() => setTrendRange(days)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 active:scale-95 cursor-pointer ${
                      trendRange === days
                        ? 'bg-white text-blue-600 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {days} Hari
                  </button>
                ))}
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorKunjungan" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="tanggal"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.08)',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                    formatter={(value: any) => [`${value} Kunjungan`, 'Jumlah']}
                  />
                  <Area
                    type="monotone"
                    dataKey="jumlah"
                    stroke="#2563eb"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorKunjungan)"
                    activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col">
            <div className="mb-2">
              <h2 className="text-lg font-bold text-slate-800">Topik Kunjungan</h2>
              <p className="text-xs text-slate-400">Sebaran layanan yang paling diminati</p>
            </div>

            {topikStats.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
                Belum ada data topik
              </div>
            ) : (
              <>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={topikStats}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={74}
                        paddingAngle={4}
                      >
                        {topikStats.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={TOPIC_COLORS[index % TOPIC_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                        formatter={(value: any) => [`${value} Kunjungan`, 'Total']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-2 space-y-2 max-h-28 overflow-y-auto pr-1">
                  {topikStats.map((item, idx) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between text-xs p-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: TOPIC_COLORS[idx % TOPIC_COLORS.length] }}
                        />
                        <span className="text-slate-700 font-medium truncate">{item.name}</span>
                      </div>
                      <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md ml-2 shrink-0">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Row 3: Tindak Lanjut Surat (Admin) + Instansi Teraktif */}
        <div className={`grid grid-cols-1 ${isAdmin ? 'lg:grid-cols-3' : 'lg:grid-cols-1'} gap-6`}>
          {isAdmin && (
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <FileTextIcon className="w-5 h-5 text-blue-600" />
                    Perlu Tindak Lanjut Nomor Surat
                  </h2>
                  <p className="text-xs text-slate-400">
                    Daftar kunjungan berstatus mepet atau belum melampirkan nomor surat
                  </p>
                </div>
                {pendingSuratList.length > 0 && (
                  <span className="bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold px-3 py-1 rounded-full">
                    {stats.menungguSurat} Pending
                  </span>
                )}
              </div>

              {pendingSuratList.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-6 text-center">
                  <p className="text-slate-700 font-semibold text-sm">
                    Semua berkas surat kunjungan sudah lengkap
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingSuratList.map((item) => (
                    <div
                      key={item.id}
                      className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50/80 hover:bg-blue-50/40 border border-slate-200/70 hover:border-blue-200 transition-all duration-200"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase shrink-0 border ${
                            item.status_surat === 'mepet'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-slate-200/80 text-slate-700 border-slate-300'
                          }`}
                        >
                          {item.status_surat}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-800 truncate">
                            {item.nama_perwakilan}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {item.instansi?.nama || 'Umum / Pribadi'} •{' '}
                            {new Date(item.waktu_kunjungan).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </p>
                        </div>
                      </div>

                      <Link
                        href={`/dashboard/kunjungan/${item.id}`}
                        className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-blue-600 text-blue-600 hover:text-white border border-slate-200 hover:border-blue-600 px-3.5 py-2 rounded-lg text-xs font-bold transition-all duration-200 active:scale-95 shrink-0"
                      >
                        Input Surat
                        <span className="transition-transform duration-200 group-hover:translate-x-1">
                          →
                        </span>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-800">Instansi Teraktif</h2>
              <p className="text-xs text-slate-400">5 lembaga dengan kunjungan terbanyak</p>
            </div>

            {topInstansi.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">Belum ada data instansi</p>
            ) : (
              <div className="space-y-3">
                {topInstansi.map((inst, idx) => (
                  <div
                    key={inst.nama}
                    className="group flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition-all duration-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${
                          idx === 0
                            ? 'bg-slate-900 text-white'
                            : 'bg-blue-50 text-blue-700 border border-blue-100'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-slate-700 line-clamp-2 leading-snug">
                        {inst.nama}
                      </p>
                    </div>
                    <span className="bg-white border border-slate-200 text-slate-800 font-bold text-xs px-2.5 py-1 rounded-lg shrink-0">
                      {inst.jumlah}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Row 4: Ringkasan Tabel Kunjungan Terbaru */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                {isUser && userTaskData.allMyTasks.length > 0
                  ? 'Riwayat Tugas Saya Terbaru'
                  : '5 Kunjungan Terakhir'}
              </h2>
              <p className="text-xs text-slate-400">
                Klik Detail untuk langsung membuka ruang kerja sesi kunjungan
              </p>
            </div>
            <Link
              href="/dashboard/kunjungan"
              className="group text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
            >
              Lihat Semua
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-xs tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3.5">Waktu</th>
                  <th className="px-5 py-3.5">Nama Tamu</th>
                  <th className="px-5 py-3.5">Instansi</th>
                  <th className="px-5 py-3.5">Nomor Surat Srikandi</th>
                  <th className="px-5 py-3.5">Status Proses</th>
                  <th className="px-5 py-3.5 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      Memuat aktivitas terbaru...
                    </td>
                  </tr>
                ) : recentKunjungan.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      Belum ada data kunjungan.
                    </td>
                  </tr>
                ) : (
                  recentKunjungan.map((item) => {
                    const nomorSurat = getNomorSurat(item);
                    const proses = item.status_proses || 'MENUNGGU_VERIFIKASI';
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-blue-50/30 transition-colors duration-200 group"
                      >
                        <td className="px-5 py-3.5 text-xs font-medium text-slate-500 whitespace-nowrap">
                          {new Date(item.waktu_kunjungan).toLocaleString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-slate-800 group-hover:text-blue-700 transition-colors">
                          {item.nama_perwakilan}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {item.instansi?.nama || '-'}
                        </td>
                        <td className="px-5 py-3.5">
                          {nomorSurat !== '-' ? (
                            <span className="font-mono text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md border border-slate-200">
                              {nomorSurat}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">-</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide border ${
                              proses === 'SELESAI'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : proses === 'MENUNGGU_APPROVAL'
                                ? 'bg-slate-900 text-white border-slate-800'
                                : proses === 'DITUGASKAN'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : proses === 'DITOLAK'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {proses.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <Link
                            href={`/dashboard/kunjungan/${item.id}`}
                            className="inline-flex items-center justify-center bg-white border border-slate-200 text-blue-600 hover:bg-blue-600 hover:text-white hover:border-blue-600 px-3.5 py-1.5 rounded-lg font-bold text-xs transition-all duration-200 active:scale-95"
                          >
                            Detail →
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

      {/* Modal Popup QR Code Form Tamu Publik */}
      {showQrModal && (
        <div
          onClick={() => setShowQrModal(false)}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center transform transition-all duration-300 scale-100"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                Akses Tamu Lobi
              </span>
              <button
                onClick={() => setShowQrModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold transition-all active:scale-90 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <h3 className="text-xl font-bold text-slate-800">Scan QR Buku Tamu</h3>
            <p className="text-xs text-slate-500 mt-1 mb-5">
              Arahkan kamera ponsel tamu untuk mengisi formulir kunjungan secara mandiri
            </p>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 inline-block mb-5 shadow-inner">
              {publicFormUrl && (
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
                    publicFormUrl
                  )}`}
                  alt="QR Code Formulir Tamu"
                  className="w-48 h-48 object-contain rounded-lg"
                />
              )}
            </div>

            <div className="space-y-2.5">
              <button
                onClick={handleCopyFormLink}
                className={`w-full py-3 px-4 rounded-xl font-bold text-sm transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${
                  copiedLink
                    ? 'bg-slate-900 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {copiedLink ? (
                  <>
                    <CheckIcon className="w-4 h-4" />
                    Tautan Form Tersalin!
                  </>
                ) : (
                  <>
                    <CopyIcon className="w-4 h-4" />
                    Salin Tautan Formulir
                  </>
                )}
              </button>

              <Link
                href="/"
                target="_blank"
                className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-slate-600 hover:text-blue-600 bg-slate-100 hover:bg-slate-200/70 transition-all duration-200 active:scale-95 flex items-center justify-center gap-1.5"
              >
                Buka Halaman Formulir ↗
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}