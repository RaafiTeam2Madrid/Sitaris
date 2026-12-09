'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function LoggedInUserCard() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (data) {
          setProfile(data);
        } else {
          setProfile({ email: user.email, role: 'USER' });
        }
      }
      setLoading(false);
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="mx-4 mb-3 p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 animate-pulse">
        <div className="h-3.5 bg-slate-700 rounded w-2/3 mb-2"></div>
        <div className="h-2.5 bg-slate-700 rounded w-1/2"></div>
      </div>
    );
  }

  if (!profile) return null;

  const displayName =
    profile.nama_lengkap ||
    (profile.email ? profile.email.split('@')[0] : 'Pengguna');

  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const roleBadgeStyle =
    profile.role === 'ADMIN'
      ? 'bg-purple-500/20 text-purple-300 border-purple-400/30'
      : profile.role === 'PIMPINAN'
      ? 'bg-blue-500/20 text-blue-300 border-blue-400/30'
      : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30';

  return (
    <div className="mx-4 mb-3 p-3.5 rounded-xl bg-slate-800/90 border border-slate-700/80 shadow-inner">
      <div className="flex items-center gap-3">
        {profile.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt={displayName}
            className="w-10 h-10 rounded-xl object-cover border border-slate-600 shrink-0 shadow-sm"
          />
        ) : (
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-sm">
            {initials || 'U'}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-white truncate" title={displayName}>
            {displayName}
          </p>
          <p className="text-[11px] text-slate-400 truncate" title={profile.email}>
            {profile.email}
          </p>
        </div>
      </div>

      <div className="mt-2.5 pt-2.5 border-t border-slate-700/70 flex items-center justify-between gap-2">
        <span
          className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider border ${roleBadgeStyle}`}
        >
          {profile.role}
        </span>
        <span className="text-[11px] text-slate-300 truncate font-medium">
          {profile.jabatan || 'Tim ANRI'}
        </span>
      </div>
    </div>
  );
}