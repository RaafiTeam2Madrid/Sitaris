'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { registerUserAction } from '@/app/actions/userActions';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    nama_lengkap: '',
    email: '',
    no_wa: '',
    jabatan: 'Peserta MagangHub',
    password: '',
    confirm_password: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'no_wa') {
      setFormData({ ...formData, no_wa: value.replace(/\D/g, '') });
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (formData.password.length < 6) {
      setErrorMsg('Password minimal terdiri dari 6 karakter.');
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    setIsLoading(true);
    const result = await registerUserAction({
      nama_lengkap: formData.nama_lengkap,
      email: formData.email,
      password: formData.password,
      no_wa: formData.no_wa,
      jabatan: formData.jabatan,
    });
    setIsLoading(false);

    if (!result.success) {
      setErrorMsg(result.error || 'Pendaftaran gagal.');
    } else {
      setIsSuccess(true);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-200 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-emerald-100">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
            ⏳
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Pendaftaran Terkirim!</h2>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Akun Anda atas nama <strong>{formData.nama_lengkap}</strong> telah terdaftar dengan status{' '}
            <span className="font-bold text-amber-600">Menunggu Approval Admin</span>. Silakan hubungi Admin Dukman TIK untuk mengaktifkan akses masuk Anda.
          </p>
          <Link
            href="/login"
            className="w-full inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-4 py-3.5 transition-all active:scale-95"
          >
            Kembali ke Halaman Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-200 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <img
            src="/logo-anri.jpg"
            alt="Logo ANRI"
            className="h-14 w-auto object-contain mix-blend-multiply mb-2"
          />
          <h1 className="text-2xl font-bold text-gray-900">Daftar Akun Internal</h1>
          <p className="text-gray-500 text-xs mt-1">
            Sistem Tamu & Registrasi Kunjungan (Sitaris ANRI)
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3.5 rounded-md text-xs font-semibold mb-5">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              name="nama_lengkap"
              value={formData.nama_lengkap}
              onChange={handleChange}
              required
              placeholder="Contoh: Aditya Raafi"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Email Aktif
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="nama@email.com"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                No. WhatsApp
              </label>
              <input
                type="tel"
                inputMode="numeric"
                name="no_wa"
                value={formData.no_wa}
                onChange={handleChange}
                required
                placeholder="08123456789"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Status / Jabatan
              </label>
              <select
                name="jabatan"
                value={formData.jabatan}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Peserta MagangHub">Peserta MagangHub</option>
                <option value="Pegawai Non-Instansi">Pegawai Non-Instansi</option>
                <option value="Staf Dukman TIK">Staf Dukman TIK</option>
                <option value="Pimpinan / Katim">Pimpinan / Katim</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Minimal 6 karakter"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Konfirmasi Password
            </label>
            <input
              type="password"
              name="confirm_password"
              value={formData.confirm_password}
              onChange={handleChange}
              required
              placeholder="Ulangi password"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-3 mt-2 transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? 'Mendaftarkan Akun...' : 'Ajukan Pendaftaran Akun'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-gray-100 text-center space-y-3">
          <p className="text-xs text-gray-600">
            Sudah memiliki akun aktif?{' '}
            <Link href="/login" className="font-bold text-blue-600 hover:underline">
              Masuk di sini
            </Link>
          </p>
          <Link
            href="/"
            className="inline-block text-xs font-medium text-slate-400 hover:text-slate-600"
          >
            ← Kembali ke Formulir Tamu
          </Link>
        </div>
      </div>
    </div>
  );
}