'use client';

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export default function FormTamuPublik() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatusText, setSubmitStatusText] = useState('');
  const [isAgreed, setIsAgreed] = useState(false);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);

  // State file surat wajib upload
  const [suratFile, setSuratFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // State untuk menyimpan data pilihan dropdown dari database
  const [instansiList, setInstansiList] = useState<any[]>([]);
  const [topikList, setTopikList] = useState<any[]>([]);

  // State untuk menyimpan isian user
  const [formData, setFormData] = useState({
    nama_perwakilan: '',
    instansi_id: '',
    jumlah_rombongan: 1,
    kontak: '',
    topik_id: '',
    pic_dituju: '',
    nomor_surat: '',
    tujuan: '',
  });

  useEffect(() => {
    const fetchMasterData = async () => {
      const { data: instansiData } = await supabase.from('instansi').select('*').order('nama');
      if (instansiData) setInstansiList(instansiData);

      const { data: topikData } = await supabase.from('topik').select('*').order('nama');
      if (topikData) setTopikList(topikData);
    };

    fetchMasterData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    if (name === 'kontak') {
      const onlyNumbers = value.replace(/\D/g, '');
      setFormData({ ...formData, kontak: onlyNumbers });
      return;
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) {
      setSuratFile(null);
      return;
    }

    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setFileError('Format file harus PDF, JPG, atau PNG.');
      setSuratFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFileError('Ukuran file maksimal 5 MB.');
      setSuratFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSuratFile(selectedFile);
  };

  const handleRemoveFile = () => {
    setSuratFile(null);
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!suratFile) {
      setFileError('Wajib mengunggah dokumen surat permohonan / surat tugas sebelum mengirim.');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatusText('Mengunggah berkas surat...');

    try {
      // 1. Upload file surat ke Supabase Storage (bucket: berkas-surat)
      const fileExt = suratFile.name.split('.').pop() || 'pdf';
      const cleanBaseName = suratFile.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 40);
      const filePath = `${Date.now()}_${cleanBaseName}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('berkas-surat')
        .upload(filePath, suratFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw new Error('Gagal mengunggah file surat: ' + uploadError.message);
      }

      // 2. Ambil Public URL file yang baru di-upload
      const { data: publicUrlData } = supabase.storage
        .from('berkas-surat')
        .getPublicUrl(filePath);

      const suratUrl = publicUrlData.publicUrl;

      setSubmitStatusText('Menyimpan data kunjungan...');

      // 3. Simpan data kunjungan ke tabel kunjungan
      const { data: kunjunganBaru, error: insertError } = await supabase
        .from('kunjungan')
        .insert([
          {
            nama_perwakilan: formData.nama_perwakilan,
            instansi_id: formData.instansi_id,
            jumlah_rombongan: Number(formData.jumlah_rombongan),
            kontak: formData.kontak || null,
            topik_id: formData.topik_id,
            pic_dituju: formData.pic_dituju || null,
            tujuan: formData.tujuan.trim() || null,
            jalur_input: 'qr',
            status_surat: 'ada',
            surat_url: suratUrl,
            status_proses: 'MENUNGGU_VERIFIKASI',
          },
        ])
        .select('id')
        .single();

      if (insertError) {
        throw new Error('Gagal menyimpan data kunjungan: ' + insertError.message);
      }

      // 4. Jika nomor surat diisi, simpan juga ke tabel relasi kunjungan_surat
      if (formData.nomor_surat.trim() !== '' && kunjunganBaru?.id) {
        await supabase.from('kunjungan_surat').insert([
          {
            kunjungan_id: kunjunganBaru.id,
            nomor_surat: formData.nomor_surat.trim(),
          },
        ]);
      }

      // Reset form & tampilkan layar sukses
      setFormData({
        nama_perwakilan: '',
        instansi_id: '',
        jumlah_rombongan: 1,
        kontak: '',
        topik_id: '',
        pic_dituju: '',
        nomor_surat: '',
        tujuan: '',
      });
      handleRemoveFile();
      setIsAgreed(false);
      setIsSubmittedSuccess(true);
    } catch (err: any) {
      alert(err.message || 'Terjadi kesalahan saat mengirim data.');
    } finally {
      setIsSubmitting(false);
      setSubmitStatusText('');
    }
  };

  if (isSubmittedSuccess) {
    return (
      <div className="w-full max-w-md mx-auto p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center border border-emerald-100">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
            ✅
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Pengajuan Terkirim!</h2>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Data kunjungan dan berkas surat Anda telah masuk ke sistem <strong>Sitaris ANRI</strong> dan saat ini sedang menunggu verifikasi oleh Admin.
          </p>
          <button
            onClick={() => setIsSubmittedSuccess(false)}
            className="w-full bg-[#1A62B7] hover:bg-blue-800 text-white font-semibold rounded-xl px-4 py-3.5 transition-all active:scale-95 cursor-pointer"
          >
            Isi Formulir Kunjungan Baru
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto p-4">
      <div className="border-l-4 border-blue-500 pl-4 mb-6">
        <p className="text-gray-700 font-medium">
          Silakan lengkapi formulir dan unggah berkas surat permohonan / surat tugas Anda
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 leading-tight">
          Formulir Kunjungan <br /> Tamu Eksternal
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Nama Perwakilan */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Nama Perwakilan <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="nama_perwakilan"
              value={formData.nama_perwakilan}
              onChange={handleChange}
              required
              placeholder="Masukkan nama lengkap"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Instansi / Lembaga */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Instansi / Lembaga <span className="text-rose-500">*</span>
            </label>
            <select
              name="instansi_id"
              value={formData.instansi_id}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">🔍 Pilih Instansi...</option>
              {instansiList.map((instansi) => (
                <option key={instansi.id} value={instansi.id}>
                  {instansi.nama}
                </option>
              ))}
            </select>
          </div>

          {/* Jumlah Rombongan */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Jumlah Rombongan <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              name="jumlah_rombongan"
              min="1"
              value={formData.jumlah_rombongan}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Kontak / WhatsApp (Hanya Angka) */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">Kontak / No. WhatsApp (opsional)</label>
            <input
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              name="kontak"
              value={formData.kontak}
              onChange={handleChange}
              placeholder="Contoh: 081234567890"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Tujuan Kunjungan */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Tujuan / Topik Kunjungan <span className="text-rose-500">*</span>
            </label>
            <select
              name="topik_id"
              value={formData.topik_id}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Pilih Topik...</option>
              {topikList.map((topik) => (
                <option key={topik.id} value={topik.id}>
                  {topik.nama}
                </option>
              ))}
            </select>
          </div>

          {/* Unit / PIC */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Unit / PIC yang Dituju <span className="text-rose-500">*</span>
            </label>
            <select
              name="pic_dituju"
              value={formData.pic_dituju}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Pilih PIC...</option>
              <option value="Tim Srikandi">Tim Srikandi</option>
              <option value="Tim Kearsipan">Tim Kearsipan</option>
            </select>
          </div>

          {/* Nomor Surat */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Nomor Surat Pengantar / Tugas (opsional)
            </label>
            <input
              type="text"
              name="nomor_surat"
              value={formData.nomor_surat}
              onChange={handleChange}
              placeholder="Contoh: B-123/UN2.F14/HKP.02/2026"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Upload File Surat (WAJIB) */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Unggah Berkas Surat (PDF / JPG / PNG) <span className="text-rose-500">*</span>
            </label>

            {!suratFile ? (
              <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-blue-300 hover:border-blue-500 bg-blue-50/40 hover:bg-blue-50 rounded-xl p-5 cursor-pointer transition-all">
                <span className="text-2xl mb-1">📄</span>
                <span className="text-sm font-semibold text-blue-700">
                  Klik untuk memilih file surat
                </span>
                <span className="text-xs text-gray-500 mt-1">
                  Format PDF, JPG, PNG (Maks. 5 MB)
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="flex items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xl shrink-0">📎</span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">
                      {suratFile.name}
                    </p>
                    <p className="text-xs text-emerald-700">
                      {(suratFile.size / 1024 / 1024).toFixed(2)} MB • Siap diunggah
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold transition-colors shrink-0 cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            )}

            {fileError && (
              <p className="text-xs font-semibold text-rose-600 mt-2">{fileError}</p>
            )}
          </div>

          {/* Deskripsi Singkat Kegiatan */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Deskripsi Singkat Kegiatan (opsional)
            </label>
            <textarea
              name="tujuan"
              rows={3}
              value={formData.tujuan}
              onChange={handleChange}
              placeholder="Jelaskan secara singkat keperluan atau agenda kunjungan Anda..."
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Checkbox Persetujuan PDP */}
          <div className="flex items-start mt-4">
            <input
              type="checkbox"
              checked={isAgreed}
              onChange={(e) => setIsAgreed(e.target.checked)}
              required
              className="mt-1 w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
            />
            <label className="ml-3 text-sm text-gray-700 leading-relaxed">
              Saya menyetujui data yang diisi digunakan untuk kebutuhan pelaporan internal ANRI sesuai UU PDP
            </label>
          </div>

          {/* Tombol Kirim */}
          <button
            type="submit"
            disabled={isSubmitting || !suratFile}
            className="w-full bg-[#1A62B7] hover:bg-blue-800 text-white font-semibold rounded-lg px-4 py-4 mt-4 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? submitStatusText || 'Mengirim...' : 'Kirim Data Kunjungan'}
          </button>
        </form>
      </div>
    </div>
  );
}