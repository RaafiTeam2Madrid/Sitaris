'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import LoggedInUserCard from '@/components/LoggedInUserCard';
import {
  getAllUsersAction,
  updateUserProfileAction,
  deleteUserAccountAction,
  getPasswordResetRequestsAction,
  approvePasswordResetAction,
  rejectPasswordResetAction,
} from '@/app/actions/userActions';

// Kompresi foto profil otomatis sebelum upload
async function compressAvatarFile(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxSize = 480;
      let width = img.width;
      let height = img.height;

      if (width > maxSize || height > maxSize) {
        if (width > height) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], 'avatar.jpg', {
              type: 'image/jpeg',
            })
          );
        },
        'image/jpeg',
        0.82
      );
    };
    img.onerror = () => resolve(file);
    img.src = url;
  });
}

function getInitials(nameOrEmail: string) {
  return (nameOrEmail || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatWaNumber(rawPhone?: string | null) {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('8')) return '62' + digits;
  return digits;
}

export default function ManajemenUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [resetRequests, setResetRequests] = useState<any[]>([]);
  const [generatedLinks, setGeneratedLinks] = useState<Record<string, string>>({});
  const [processingResetId, setProcessingResetId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [pendingRoleSelection, setPendingRoleSelection] = useState<
    Record<string, 'ADMIN' | 'PIMPINAN' | 'USER'>
  >({});

  // State Modal Edit User & Upload Foto Profil
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const loadData = async () => {
    setLoading(true);
    const [usersRes, resetRes] = await Promise.all([
      getAllUsersAction(),
      getPasswordResetRequestsAction(),
    ]);

    if (usersRes.success) {
      setUsers(usersRes.data);
    } else {
      alert('Gagal memuat data pengguna: ' + usersRes.error);
    }

    if (resetRes.success) {
      setResetRequests(resetRes.data);
    }

    setLoading(false);
  };

  useEffect(() => {
    const checkAdminAndLoad = async () => {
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

      if (profile?.role !== 'ADMIN') {
        router.push('/dashboard');
        return;
      }

      await loadData();
    };

    checkAdminAndLoad();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const handleQuickApprove = async (userId: string) => {
    const chosenRole = pendingRoleSelection[userId] || 'USER';
    const res = await updateUserProfileAction(userId, {
      status_akun: 'APPROVED',
      role: chosenRole,
    });

    if (res.success) {
      await loadData();
    } else {
      alert('Gagal menyetujui akun: ' + res.error);
    }
  };

  const handleQuickReject = async (userId: string) => {
    if (!confirm('Tolak pengajuan akun ini?')) return;
    const res = await updateUserProfileAction(userId, {
      status_akun: 'REJECTED',
    });

    if (res.success) {
      await loadData();
    } else {
      alert('Gagal menolak akun: ' + res.error);
    }
  };

  // Handler Approval & Penolakan Reset Password
  const handleApproveReset = async (reqId: string) => {
    setProcessingResetId(reqId);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const res = await approvePasswordResetAction(reqId, origin);
    setProcessingResetId(null);

    if (res.success && res.resetLink) {
      setGeneratedLinks((prev) => ({ ...prev, [reqId]: res.resetLink! }));
      await loadData();
    } else {
      alert('Gagal menyetujui reset password: ' + res.error);
    }
  };

  const handleRejectReset = async (reqId: string) => {
    if (!confirm('Tolak pengajuan reset password ini?')) return;
    setProcessingResetId(reqId);
    const res = await rejectPasswordResetAction(reqId);
    setProcessingResetId(null);

    if (res.success) {
      await loadData();
    } else {
      alert('Gagal menolak pengajuan: ' + res.error);
    }
  };

  const handleCopyResetLink = async (reqId: string, link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(reqId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      alert('Silakan salin tautan secara manual dari kotak link.');
    }
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingUser) return;

    setIsUploadingAvatar(true);
    try {
      const compressed = await compressAvatarFile(file);
      const filePath = `${editingUser.id}/${Date.now()}.jpg`;

      const { error: uploadErr } = await supabase.storage
        .from('avatars')
        .upload(filePath, compressed, { cacheControl: '3600', upsert: true });

      if (uploadErr) {
        throw new Error(uploadErr.message);
      }

      const { data: pubData } = supabase.storage.from('avatars').getPublicUrl(filePath);
      setEditingUser({ ...editingUser, avatar_url: pubData.publicUrl });
    } catch (err: any) {
      alert('Gagal mengunggah foto profil: ' + err.message);
    } finally {
      setIsUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setIsSavingEdit(true);

    const res = await updateUserProfileAction(editingUser.id, {
      nama_lengkap: editingUser.nama_lengkap,
      jabatan: editingUser.jabatan,
      no_wa: editingUser.no_wa || null,
      role: editingUser.role,
      status_akun: editingUser.status_akun,
      is_available: editingUser.is_available,
      avatar_url: editingUser.avatar_url || null,
      busy_until: editingUser.is_available ? null : editingUser.busy_until?.trim() || null,
      busy_note: editingUser.is_available ? null : editingUser.busy_note?.trim() || null,
    });

    setIsSavingEdit(false);

    if (res.success) {
      setEditingUser(null);
      await loadData();
    } else {
      alert('Gagal menyimpan perubahan: ' + res.error);
    }
  };

  const handleDeleteUser = async (user: any) => {
    if (user.id === currentUserId) {
      alert('Anda tidak dapat menghapus akun Anda sendiri yang sedang login.');
      return;
    }

    const confirmed = confirm(
      `Hapus permanen akun "${user.nama_lengkap || user.email}"? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    const res = await deleteUserAccountAction(user.id);
    if (res.success) {
      await loadData();
    } else {
      alert('Gagal menghapus akun: ' + res.error);
    }
  };

  const pendingCount = useMemo(
    () => users.filter((u) => u.status_akun === 'PENDING').length,
    [users]
  );

  const pendingResetCount = useMemo(
    () => resetRequests.filter((r) => r.status === 'PENDING').length,
    [resetRequests]
  );

  const totalBadgeCount = pendingCount + pendingResetCount;

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchTab = activeTab === 'ALL' || u.status_akun === activeTab;
      const keyword = searchQuery.toLowerCase();
      const matchSearch =
        (u.nama_lengkap || '').toLowerCase().includes(keyword) ||
        (u.email || '').toLowerCase().includes(keyword) ||
        (u.jabatan || '').toLowerCase().includes(keyword);
      return matchTab && matchSearch;
    });
  }, [users, activeTab, searchQuery]);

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
            className="flex items-center gap-3 hover:bg-slate-700/80 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-gray-300 hover:text-white hover:translate-x-1"
          >
            <span>👥</span> Kunjungan
          </Link>
          <Link
            href="/dashboard/users"
            className="flex items-center justify-between bg-blue-600/20 text-blue-400 px-4 py-3 rounded-xl text-sm font-semibold shadow-inner border border-blue-500/20 transition-all duration-200"
          >
            <span className="flex items-center gap-3">
              <span>🛡️</span> Manajemen User
            </span>
            {totalBadgeCount > 0 && (
              <span className="bg-amber-500 text-slate-900 text-xs font-extrabold px-2 py-0.5 rounded-full">
                {totalBadgeCount}
              </span>
            )}
          </Link>
          <Link
            href="/dashboard/master"
            className="flex items-center gap-3 hover:bg-slate-700/80 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-gray-300 hover:text-white hover:translate-x-1"
          >
            <span>📂</span> Master Data
          </Link>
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
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-800 tracking-tight">
            Manajemen Pengguna & Approval
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Kelola foto profil anggota, hak akses (Admin, Pimpinan, User), dan pantau jadwal ketersediaan tim
          </p>
        </div>

        {/* Antrean Approval Reset Password */}
        {resetRequests.length > 0 && (
          <div className="bg-blue-50/90 border border-blue-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-blue-950 flex items-center gap-2">
                <span>🔐</span> Permintaan Reset Password ({resetRequests.length} Pengajuan)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resetRequests.map((req) => {
                const prof = req.profile || {};
                const namaUser = prof.nama_lengkap || req.email;
                const waFormatted = formatWaNumber(prof.no_wa);
                const generatedLink = generatedLinks[req.id];
                const waText = generatedLink
                  ? `Halo ${namaUser}, pengajuan reset password akun Sitaris ANRI Anda telah disetujui Admin.\n\nSilakan buka tautan sekali pakai berikut untuk membuat password baru:\n${generatedLink}`
                  : '';

                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-xl p-4 border border-blue-200 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-800 text-sm truncate">{namaUser}</p>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              req.status === 'PENDING'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {req.status === 'PENDING' ? 'Menunggu' : 'Disetujui'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{req.email}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {prof.jabatan || 'Tim ANRI'} •{' '}
                          {prof.no_wa ? `WA: ${prof.no_wa}` : 'No. WA belum diisi'}
                        </p>
                      </div>
                    </div>

                    {generatedLink ? (
                      <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3 space-y-2">
                        <p className="text-[11px] font-bold text-emerald-900">
                          ✅ Tautan reset sekali pakai siap dikirim:
                        </p>
                        <input
                          type="text"
                          readOnly
                          value={generatedLink}
                          onClick={(e) => (e.target as HTMLInputElement).select()}
                          className="w-full text-[11px] bg-white border border-emerald-300 rounded-md px-2.5 py-1.5 text-slate-700 font-mono"
                        />
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleCopyResetLink(req.id, generatedLink)}
                            className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                          >
                            {copiedId === req.id ? '✓ Tersalin' : '📋 Salin Link'}
                          </button>

                          {waFormatted && (
                            <a
                              href={`https://wa.me/${waFormatted}?text=${encodeURIComponent(waText)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1"
                            >
                              📱 Kirim via WhatsApp
                            </a>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={processingResetId === req.id}
                          onClick={() => handleApproveReset(req.id)}
                          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
                        >
                          {processingResetId === req.id
                            ? 'Membuat Link...'
                            : req.status === 'APPROVED'
                            ? '🔄 Buat Ulang Link Reset'
                            : '✅ Setujui & Buat Link Reset'}
                        </button>

                        <button
                          type="button"
                          disabled={processingResetId === req.id}
                          onClick={() => handleRejectReset(req.id)}
                          className="bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Antrean Approval Pendaftaran Baru */}
        {pendingCount > 0 && (
          <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-amber-900 flex items-center gap-2">
                <span>🔔</span> Menunggu Persetujuan Pendaftaran ({pendingCount} Akun)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {users
                .filter((u) => u.status_akun === 'PENDING')
                .map((u) => (
                  <div
                    key={u.id}
                    className="bg-white rounded-xl p-4 border border-amber-200 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {u.avatar_url ? (
                          <img
                            src={u.avatar_url}
                            alt={u.nama_lengkap || u.email}
                            className="w-12 h-12 rounded-xl object-cover border border-gray-200 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 font-extrabold text-sm flex items-center justify-center shrink-0">
                            {getInitials(u.nama_lengkap || u.email)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 text-base truncate">
                            {u.nama_lengkap || 'Tanpa Nama'}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{u.email}</p>
                          {u.no_wa && (
                            <p className="text-xs text-emerald-700 font-medium mt-1">
                              📱 WA: {u.no_wa}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0">
                        {u.jabatan || 'User'}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center gap-2">
                      <select
                        value={pendingRoleSelection[u.id] || 'USER'}
                        onChange={(e) =>
                          setPendingRoleSelection({
                            ...pendingRoleSelection,
                            [u.id]: e.target.value as 'ADMIN' | 'PIMPINAN' | 'USER',
                          })
                        }
                        className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="USER">Role: USER (Tim / Magang)</option>
                        <option value="PIMPINAN">Role: PIMPINAN</option>
                        <option value="ADMIN">Role: ADMIN</option>
                      </select>

                      <button
                        onClick={() => handleQuickApprove(u.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
                      >
                        ✅ Setujui
                      </button>

                      <button
                        onClick={() => handleQuickReject(u.id)}
                        className="bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
                      >
                        Tolak
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Tabel Daftar Semua Pengguna */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="inline-flex bg-slate-100 p-1 rounded-xl self-start">
              {(
                [
                  { key: 'ALL', label: `Semua (${users.length})` },
                  { key: 'PENDING', label: `Pending (${pendingCount})` },
                  { key: 'APPROVED', label: 'Aktif' },
                  { key: 'REJECTED', label: 'Ditolak' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === tab.key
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
                placeholder="Cari nama, email, atau jabatan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border border-gray-200 rounded-xl pl-10 pr-4 py-2 w-full md:w-72 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-xs tracking-wider border-b border-gray-100">
                <tr>
                  <th className="px-5 py-4">Pengguna</th>
                  <th className="px-5 py-4">Jabatan & Kontak</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Status Akun</th>
                  <th className="px-5 py-4">Ketersediaan & Jam</th>
                  <th className="px-5 py-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-gray-400">
                      Memuat daftar pengguna...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-gray-400">
                      Tidak ada data pengguna yang sesuai.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const displayName = u.nama_lengkap || 'Admin / Belum Diisi';
                    return (
                      <tr key={u.id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {u.avatar_url ? (
                              <a
                                href={u.avatar_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Lihat foto ukuran penuh"
                              >
                                <img
                                  src={u.avatar_url}
                                  alt={displayName}
                                  className="w-11 h-11 rounded-full object-cover border-2 border-blue-100 shadow-xs shrink-0 hover:scale-105 transition-transform"
                                />
                              </a>
                            ) : (
                              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                                {getInitials(displayName)}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-slate-800">{displayName}</p>
                              <p className="text-xs text-slate-500">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-xs font-semibold text-slate-700">{u.jabatan || '-'}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{u.no_wa || '-'}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${
                              u.role === 'ADMIN'
                                ? 'bg-purple-100 text-purple-700'
                                : u.role === 'PIMPINAN'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${
                              u.status_akun === 'APPROVED'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : u.status_akun === 'PENDING'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {u.status_akun || 'APPROVED'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div>
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                u.is_available ? 'text-emerald-600' : 'text-amber-600'
                              }`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  u.is_available ? 'bg-emerald-500' : 'bg-amber-500'
                                }`}
                              />
                              {u.is_available
                                ? 'Tersedia'
                                : `Bertugas${u.busy_until ? ` s.d. ${u.busy_until}` : ''}`}
                            </span>
                            {!u.is_available && u.busy_note && (
                              <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                                {u.busy_note}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => setEditingUser({ ...u })}
                              className="bg-white hover:bg-blue-600 text-blue-600 hover:text-white border border-blue-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
                            >
                              Ubah
                            </button>
                            {u.id !== currentUserId && (
                              <button
                                onClick={() => handleDeleteUser(u)}
                                className="bg-white hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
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

      {/* Modal Ubah Pengguna + Upload Foto Profil */}
      {editingUser && (
        <div
          onClick={() => setEditingUser(null)}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
              <h3 className="text-lg font-bold text-slate-800">Ubah Profil & Hak Akses</h3>
              <button
                onClick={() => setEditingUser(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              {/* Foto Profil Uploader */}
              <div className="flex items-center gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                {editingUser.avatar_url ? (
                  <img
                    src={editingUser.avatar_url}
                    alt="Preview Avatar"
                    className="w-16 h-16 rounded-full object-cover border-2 border-blue-200 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-blue-600 text-white font-extrabold text-lg flex items-center justify-center shrink-0">
                    {getInitials(editingUser.nama_lengkap || editingUser.email)}
                  </div>
                )}

                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-slate-700">Foto Profil Anggota</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all">
                      {isUploadingAvatar ? 'Mengunggah...' : '📷 Pilih Foto'}
                      <input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/*"
                        disabled={isUploadingAvatar}
                        onChange={handleAvatarFileChange}
                        className="hidden"
                      />
                    </label>
                    {editingUser.avatar_url && (
                      <button
                        type="button"
                        onClick={() => setEditingUser({ ...editingUser, avatar_url: null })}
                        className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={editingUser.nama_lengkap || ''}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, nama_lengkap: e.target.value })
                  }
                  required
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                    No. WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={editingUser.no_wa || ''}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        no_wa: e.target.value.replace(/\D/g, ''),
                      })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                    Jabatan / Status
                  </label>
                  <input
                    type="text"
                    value={editingUser.jabatan || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, jabatan: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                    Role Akses
                  </label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="USER">USER (Tim / Magang)</option>
                    <option value="PIMPINAN">PIMPINAN</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                    Status Akun
                  </label>
                  <select
                    value={editingUser.status_akun || 'APPROVED'}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, status_akun: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="APPROVED">APPROVED (Aktif)</option>
                    <option value="PENDING">PENDING</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
              </div>

              {/* Status Ketersediaan & Keterangan Jam */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Status Ketersediaan Penugasan
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingUser({ ...editingUser, is_available: !editingUser.is_available })
                    }
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      editingUser.is_available
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {editingUser.is_available ? '🟢 Tersedia' : '🟡 Sedang Bertugas'}
                  </button>
                </div>

                {!editingUser.is_available && (
                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Bertugas Sampai Jam
                      </label>
                      <input
                        type="text"
                        placeholder="Misal: 15:30 WIB"
                        value={editingUser.busy_until || ''}
                        onChange={(e) =>
                          setEditingUser({ ...editingUser, busy_until: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Keterangan Kegiatan
                      </label>
                      <input
                        type="text"
                        placeholder="Misal: Dampingi Tamu"
                        value={editingUser.busy_note || ''}
                        onChange={(e) =>
                          setEditingUser({ ...editingUser, busy_note: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit || isUploadingAvatar}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
                >
                  {isSavingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}