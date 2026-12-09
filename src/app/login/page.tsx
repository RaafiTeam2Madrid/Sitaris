'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password,
    });

    if (error) {
      setIsLoading(false);
      setErrorMsg(
        error.message === 'Invalid login credentials' ? 'Email atau Password salah!' : error.message
      );
      return;
    }

    if (data.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('status_akun')
        .eq('id', data.user.id)
        .single();

      if (profile?.status_akun === 'PENDING') {
        await supabase.auth.signOut();
        setIsLoading(false);
        setErrorMsg(
          'Akun Anda masih menunggu persetujuan (approval) dari Admin. Silakan hubungi Admin.'
        );
        return;
      }

      if (profile?.status_akun === 'REJECTED') {
        await supabase.auth.signOut();
        setIsLoading(false);
        setErrorMsg('Pengajuan pendaftaran akun Anda ditolak oleh Admin.');
        return;
      }

      setIsLoading(false);
      setIsSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 800);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-200 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 transform transition-all duration-500 hover:scale-[1.01]">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="mb-3 flex items-center justify-center">
            <img
              src="/logo-anri.jpg"
              alt="Logo ANRI"
              className="h-16 w-auto object-contain mix-blend-multiply"
            />
          </div>
          <h2 className="font-bold text-lg text-gray-800 tracking-tight">Arsip Nasional</h2>
          <p className="text-xs font-medium text-gray-500 mb-5">Republik Indonesia</p>

          <div className="w-full border-b border-gray-100 mb-5"></div>

          <h1 className="text-2xl font-bold text-gray-900">Login Petugas & Tim</h1>
          <p className="text-gray-500 text-sm mt-1">Sistem Tamu & Registrasi Kunjungan (Sitaris)</p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-md text-xs font-semibold mb-6">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
              placeholder="nama@anri.go.id"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || isSuccess}
            className={`w-full font-bold rounded-lg px-4 py-3 flex items-center justify-center gap-2 transition-all duration-300 ease-in-out transform active:scale-95 cursor-pointer ${
              isSuccess
                ? 'bg-green-500 hover:bg-green-600 text-white scale-105 shadow-lg shadow-green-200'
                : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg'
            }`}
          >
            {isLoading ? 'Memeriksa...' : isSuccess ? '✅ Login Berhasil!' : 'Masuk ke Dashboard'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-gray-100 space-y-3 text-center">
          <p className="text-xs text-gray-600">
            Pegawai / Peserta Magang baru?{' '}
            <Link href="/register" className="font-bold text-blue-600 hover:underline">
              Daftar Akun di sini
            </Link>
          </p>

          <Link
            href="/"
            className="group w-full flex items-center justify-center gap-2 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-blue-600 font-semibold text-sm py-3 px-4 rounded-lg border border-slate-200 transition-all duration-200 active:scale-95"
          >
            <span className="transform transition-transform duration-200 group-hover:-translate-x-1">
              ←
            </span>
            Kembali ke Formulir Tamu
          </Link>
        </div>
      </div>
    </div>
  );
}