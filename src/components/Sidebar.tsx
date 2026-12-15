'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getPasswordResetRequestsAction } from '@/app/actions/userActions';

interface UserProfile {
  id: string;
  nama_lengkap: string | null;
  email: string | null;
  role: 'ADMIN' | 'PIMPINAN' | 'USER' | string;
  avatar_url: string | null;
}

function getInitials(nameOrEmail?: string | null) {
  return (nameOrEmail || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [pendingBadge, setPendingBadge] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const loadSidebarData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user || !active) return;

      const { data: prof } = await supabase
        .from('profiles')
        .select('id, nama_lengkap, email, role, avatar_url')
        .eq('id', user.id)
        .single();

      if (!active) return;

      const userProfile: UserProfile = {
        id: user.id,
        nama_lengkap: prof?.nama_lengkap || user.email?.split('@')[0] || 'Pengguna',
        email: prof?.email || user.email || '',
        role: prof?.role || 'USER',
        avatar_url: prof?.avatar_url || null,
      };

      setProfile(userProfile);

      if (userProfile.role === 'ADMIN') {
        try {
          const [{ count: pendingUsers }, resetRes] = await Promise.all([
            supabase
              .from('profiles')
              .select('id', { count: 'exact', head: true })
              .eq('status_akun', 'PENDING'),
            getPasswordResetRequestsAction(),
          ]);

          const pendingResets = resetRes.success
            ? resetRes.data.filter((r: any) => r.status === 'PENDING').length
            : 0;

          if (active) {
            setPendingBadge((pendingUsers || 0) + pendingResets);
          }
        } catch {
          // Abaikan jika gagal memuat badge
        }
      }
    };

    loadSidebarData();

    return () => {
      active = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const isAdmin = profile?.role === 'ADMIN';

  const navItems = [
    {
      label: 'Beranda',
      href: '/dashboard',
      active: pathname === '/dashboard',
      visible: true,
      badge: 0,
      icon: (
        <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      label: 'Kunjungan',
      href: '/dashboard/kunjungan',
      active:
        pathname.startsWith('/dashboard/kunjungan') || pathname.startsWith('/dashboard/tambah'),
      visible: true,
      badge: 0,
      icon: (
        <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      label: 'Manajemen User',
      href: '/dashboard/users',
      active: pathname.startsWith('/dashboard/users'),
      visible: isAdmin,
      badge: pendingBadge,
      icon: (
        <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    {
      label: 'Master Data',
      href: '/dashboard/master',
      active: pathname.startsWith('/dashboard/master'),
      visible: isAdmin,
      badge: 0,
      icon: (
        <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
        </svg>
      ),
    },
  ];

  const roleLabel =
    profile?.role === 'ADMIN'
      ? 'Administrator'
      : profile?.role === 'PIMPINAN'
      ? 'Pimpinan'
      : 'Tim Pelaksana';

  return (
    <>
      {/* Tombol Buka Sidebar di Layar HP */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Buka Menu"
        className="lg:hidden fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-slate-900 text-white shadow-lg border border-slate-700 flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Backdrop Mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sidebar Utama */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-[#0f172a] via-[#131d33] to-[#0f172a] text-slate-200 border-r border-slate-800/80 shadow-xl shrink-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          collapsed ? 'w-[78px]' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Header Identitas Instansi */}
        <div className="h-[76px] px-4 flex items-center justify-between border-b border-slate-800/80">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 min-w-0 group"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-10 h-10 rounded-xl bg-white p-1.5 shadow-sm shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
              <img src="/anri.png" alt="Logo ANRI" className="w-full h-full object-contain" />
            </div>
            <div
              className={`min-w-0 transition-all duration-200 ${
                collapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm tracking-wider text-white">SITARIS</span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              </div>
              <p className="text-[11px] text-slate-400 truncate">Arsip Nasional RI</p>
            </div>
          </Link>

          {/* Tombol Collapse Desktop */}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? 'Perluas Sidebar' : 'Perkecil Sidebar'}
            className="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
          >
            <svg
              className={`w-4 h-4 transition-transform duration-300 ${
                collapsed ? 'rotate-180' : ''
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </div>

        {/* Label Seksi */}
        {!collapsed && (
          <div className="px-5 pt-5 pb-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Menu Utama
            </p>
          </div>
        )}

        {/* Daftar Navigasi */}
        <nav className={`flex-1 px-3 ${collapsed ? 'pt-5' : 'pt-1'} space-y-1.5 overflow-y-auto`}>
          {navItems
            .filter((item) => item.visible)
            .map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={`group relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 ease-out ${
                  item.active
                    ? 'bg-blue-600/15 text-white font-semibold border border-blue-500/25 shadow-xs'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] border border-transparent'
                }`}
              >
                {/* Indikator Vertikal Aktif */}
                <span
                  className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full bg-blue-500 transition-all duration-300 ${
                    item.active ? 'h-5 opacity-100' : 'h-0 opacity-0'
                  }`}
                />

                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className={`shrink-0 transition-transform duration-200 ${
                      item.active
                        ? 'text-blue-400 scale-105'
                        : 'text-slate-400 group-hover:text-blue-400 group-hover:scale-110'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span
                    className={`truncate transition-transform duration-200 ${
                      !item.active ? 'group-hover:translate-x-0.5' : ''
                    } ${collapsed ? 'hidden' : 'block'}`}
                  >
                    {item.label}
                  </span>
                </span>

                {item.badge > 0 && (
                  <span
                    className={`bg-amber-400 text-slate-950 text-[10px] font-extrabold rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${
                      collapsed
                        ? 'absolute top-1.5 right-1.5 w-4 h-4'
                        : 'px-2 py-0.5 min-w-[20px]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
        </nav>

        {/* Footer Terpadu: Profil Singkat + Tombol Keluar */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/30">
          <div
            className={`flex items-center ${
              collapsed ? 'flex-col gap-2.5 py-1' : 'justify-between gap-2.5 px-2.5 py-2'
            } rounded-xl bg-slate-900/70 border border-slate-800/80 transition-colors hover:border-slate-700/80`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.nama_lengkap || 'Profil'}
                    className="w-9 h-9 rounded-full object-cover border border-slate-700"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white text-xs font-bold flex items-center justify-center border border-blue-400/20">
                    {getInitials(profile?.nama_lengkap || profile?.email)}
                  </div>
                )}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
              </div>

              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-100 truncate">
                    {profile?.nama_lengkap || 'Memuat...'}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">{roleLabel}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Keluar dari Sitaris"
              className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200 active:scale-95 cursor-pointer shrink-0"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}