'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { requestPasswordResetAction } from '@/app/actions/userActions';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // State Modal Lupa Password
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [isSubmittingForgot, setIsSubmittingForgot] = useState(false);
  const [forgotFeedback, setForgotFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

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

  const openForgotModal = () => {
    setForgotEmail(email.trim());
    setForgotFeedback(null);
    setShowForgotModal(true);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingForgot(true);
    setForgotFeedback(null);

    const res = await requestPasswordResetAction(forgotEmail);
    setIsSubmittingForgot(false);

    if (res.success) {
      setForgotFeedback({
        type: 'success',
        text:
          res.message ||
          'Pengajuan berhasil dikirim. Silakan hubungi Admin untuk menyetujui dan mengirimkan tautan reset.',
      });
    } else {
      setForgotFeedback({
        type: 'error',
        text: res.error || 'Gagal mengirim pengajuan reset password.',
      });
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
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-semibold text-gray-700">Password</label>
              <button
                type="button"
                onClick={openForgotModal}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
              >
                Lupa Password?
              </button>
            </div>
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
            Kembali ke Formulir Tamu
          </Link>
        </div>
      </div>

      {/* Modal Pengajuan Reset Password */}
      {showForgotModal && (
        <div
          onClick={() => setShowForgotModal(false)}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100"
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-slate-800">Ajukan Reset Password</h3>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Masukkan email akun Sitaris Anda. Setelah diajukan, <strong>Admin</strong> akan
              memverifikasi dan mengirimkan tautan khusus untuk membuat password baru melalui
              WhatsApp.
            </p>

            {forgotFeedback && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold mb-4 border ${
                  forgotFeedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {forgotFeedback.text}
              </div>
            )}

            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Email Terdaftar
                </label>
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="nama@anri.go.id"
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingForgot}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
                >
                  {isSubmittingForgot ? 'Mengirim...' : 'Kirim Pengajuan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}