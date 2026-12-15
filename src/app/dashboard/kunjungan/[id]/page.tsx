'use client';

import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';

// ==========================================
// IKON GARIS MONOKROM (SERAGAM DENGAN SIDEBAR)
// ==========================================
function ClipboardListIcon({ className = 'w-4 h-4' }: { className?: string }) {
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

function ClockIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function FileTextIcon({ className = 'w-4 h-4' }: { className?: string }) {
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

function ShieldCheckIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function CheckIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function UserPlusIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="19" x2="19" y1="8" y2="14" />
      <line x1="22" x2="16" y1="11" y2="11" />
    </svg>
  );
}

function MessageSquareIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function MailIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function EditIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z" />
    </svg>
  );
}

function CameraIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

function SaveIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
      <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" />
      <path d="M7 3v4a1 1 0 0 0 1 1h7" />
    </svg>
  );
}

function SendIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
      <path d="m21.854 2.147-10.94 10.939" />
    </svg>
  );
}

function AwardIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  );
}

function RotateCcwIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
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

async function compressImageFile(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxWidth = 1280;
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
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
          const compressed = new File([blob], file.name.replace(/\.[^/.]+$/, '.jpg'), {
            type: 'image/jpeg',
          });
          resolve(compressed);
        },
        'image/jpeg',
        0.78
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

export default function DetailSesiKunjunganPage() {
  const router = useRouter();
  const params = useParams();
  const kunjunganId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [kunjungan, setKunjungan] = useState<any>(null);
  const [teamList, setTeamList] = useState<any[]>([]);
  const [notulenRecord, setNotulenRecord] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // State Admin: Verifikasi, Penugasan & Estimasi Jam Bertugas
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<string>('');
  const [busyUntilInput, setBusyUntilInput] = useState<string>('');
  const [nomorSuratInput, setNomorSuratInput] = useState<string>('');
  const [isUpdatingAdmin, setIsUpdatingAdmin] = useState(false);

  // State User: Notulen, Tindak Lanjut & Foto Rapat
  const [isiNotulen, setIsiNotulen] = useState('');
  const [rencanaTindakLanjut, setRencanaTindakLanjut] = useState('');
  const [fotoRapatUrls, setFotoRapatUrls] = useState<string[]>([]);
  const [isUploadingFoto, setIsUploadingFoto] = useState(false);
  const [isSavingNotulen, setIsSavingNotulen] = useState(false);
  const fotoInputRef = useRef<HTMLInputElement | null>(null);

  // State Pimpinan: Approval Akhir
  const [catatanPimpinan, setCatatanPimpinan] = useState('');
  const [isApprovingPimpinan, setIsApprovingPimpinan] = useState(false);

  const recordAuditLog = async (
    actionType: string,
    title: string,
    description: string,
    actorOverride?: any
  ) => {
    const actor = actorOverride || currentUser;
    const actorName = actor?.nama_lengkap || actor?.email || 'Sistem';
    await supabase.from('kunjungan_logs').insert([
      {
        kunjungan_id: kunjunganId,
        actor_id: actor?.id || null,
        actor_name: actorName,
        action_type: actionType,
        title,
        description,
      },
    ]);
  };

  const fetchAllSessionData = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push('/login');
      return;
    }

    const { data: myProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (myProfile) setCurrentUser(myProfile);

    // 1. Ambil detail kunjungan
    const { data: visitData, error } = await supabase
      .from('kunjungan')
      .select('*, instansi(nama), topik(nama), kunjungan_surat(nomor_surat)')
      .eq('id', kunjunganId)
      .maybeSingle();

    if (error) {
      alert('Gagal memuat detail kunjungan: ' + error.message);
      router.push('/dashboard/kunjungan');
      return;
    }

    if (!visitData) {
      alert('Data kunjungan tidak ditemukan.');
      router.push('/dashboard/kunjungan');
      return;
    }

    setKunjungan(visitData);
    setSelectedAssigneeId(visitData.assigned_to || '');
    setCatatanPimpinan(visitData.catatan_pimpinan || '');

    const existingNomor = Array.isArray(visitData.kunjungan_surat)
      ? visitData.kunjungan_surat[0]?.nomor_surat || ''
      : visitData.kunjungan_surat?.nomor_surat || '';
    setNomorSuratInput(existingNomor);

    // 2. Ambil daftar tim aktif
    const { data: profilesData } = await supabase
      .from('profiles')
      .select('*')
      .eq('status_akun', 'APPROVED')
      .order('is_available', { ascending: false });

    if (profilesData) {
      setTeamList(profilesData);
      const currentAssigned = profilesData.find((p) => p.id === visitData.assigned_to);
      if (currentAssigned?.busy_until) {
        setBusyUntilInput(currentAssigned.busy_until);
      }
    }

    // 3. Ambil data notulen & dokumentasi rapat
    const { data: notulenData } = await supabase
      .from('kunjungan_notulen')
      .select('*')
      .eq('kunjungan_id', kunjunganId)
      .maybeSingle();

    setNotulenRecord(notulenData || null);
    if (notulenData) {
      setIsiNotulen(notulenData.isi_notulen || '');
      setRencanaTindakLanjut(notulenData.rencana_tindak_lanjut || '');
      setFotoRapatUrls(notulenData.foto_rapat_urls || []);
    }

    // 4. Ambil riwayat audit log kunjungan
    const { data: logsData } = await supabase
      .from('kunjungan_logs')
      .select('*')
      .eq('kunjungan_id', kunjunganId)
      .order('created_at', { ascending: true });

    setAuditLogs(logsData || []);
    setLoading(false);
  };

  useEffect(() => {
    if (kunjunganId) {
      fetchAllSessionData();
    }
  }, [kunjunganId]);

  const formatWaNumber = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    if (digits.startsWith('8')) return '62' + digits;
    return digits;
  };

  // ==========================================
  // AKSI ADMIN: VERIFIKASI & ASSIGN TIM
  // ==========================================
  const handleVerifySubmission = async (decision: 'VERIFIED' | 'REJECTED') => {
    setIsUpdatingAdmin(true);

    if (nomorSuratInput.trim() !== '') {
      const { data: existingSurat } = await supabase
        .from('kunjungan_surat')
        .select('nomor_surat')
        .eq('kunjungan_id', kunjunganId)
        .maybeSingle();

      if (existingSurat) {
        await supabase
          .from('kunjungan_surat')
          .update({ nomor_surat: nomorSuratInput.trim() })
          .eq('kunjungan_id', kunjunganId);
      } else {
        await supabase.from('kunjungan_surat').insert([
          {
            kunjungan_id: kunjunganId,
            nomor_surat: nomorSuratInput.trim(),
          },
        ]);
      }
    }

    const nextStatus = decision === 'VERIFIED' ? 'DITUGASKAN' : 'DITOLAK';
    const { error } = await supabase
      .from('kunjungan')
      .update({
        status_proses: nextStatus,
        status_surat: decision === 'VERIFIED' ? 'ada' : kunjungan.status_surat,
      })
      .eq('id', kunjunganId);

    if (!error) {
      await recordAuditLog(
        decision,
        decision === 'VERIFIED' ? 'Pengajuan Diverifikasi Sah' : 'Pengajuan Ditolak Admin',
        decision === 'VERIFIED'
          ? `Berkas surat diverifikasi${
              nomorSuratInput.trim() ? ` (No. Surat: ${nomorSuratInput.trim()})` : ''
            }.`
          : 'Pengajuan kunjungan ditolak pada tahap verifikasi awal.'
      );
    }

    setIsUpdatingAdmin(false);

    if (error) {
      alert('Gagal memperbarui verifikasi: ' + error.message);
    } else {
      alert(
        decision === 'VERIFIED'
          ? 'Pengajuan kunjungan berhasil diverifikasi! Silakan pilih tim pelaksana.'
          : 'Pengajuan kunjungan ditolak.'
      );
      await fetchAllSessionData();
    }
  };

  const handleAssignTeam = async () => {
    if (!selectedAssigneeId) {
      alert('Pilih anggota tim terlebih dahulu sebelum menugaskan.');
      return;
    }

    setIsUpdatingAdmin(true);

    const targetMember = teamList.find((m) => m.id === selectedAssigneeId);
    const targetName = targetMember?.nama_lengkap || targetMember?.email || 'Anggota Tim';
    const untilText = busyUntilInput.trim();

    const { error } = await supabase
      .from('kunjungan')
      .update({
        assigned_to: selectedAssigneeId,
        status_proses:
          kunjungan.status_proses === 'MENUNGGU_VERIFIKASI'
            ? 'DITUGASKAN'
            : kunjungan.status_proses,
      })
      .eq('id', kunjunganId);

    await supabase
      .from('profiles')
      .update({
        is_available: false,
        busy_until: untilText || null,
        busy_note: `Kunjungan ${kunjungan.instansi?.nama || kunjungan.nama_perwakilan}`,
      })
      .eq('id', selectedAssigneeId);

    if (!error) {
      await recordAuditLog(
        'ASSIGNED',
        `Ditugaskan ke ${targetName}`,
        `Admin menugaskan ${targetName} (${targetMember?.jabatan || 'Tim'})${
          untilText ? ` dengan estimasi bertugas sampai jam ${untilText}` : ''
        }.`
      );
    }

    setIsUpdatingAdmin(false);

    if (error) {
      alert('Gagal menugaskan tim: ' + error.message);
    } else {
      alert('Tim pelaksana berhasil ditugaskan!');
      await fetchAllSessionData();
    }
  };

  // ==========================================
  // AKSI USER: UPLOAD FOTO RAPAT & SIMPAN NOTULEN
  // ==========================================
  const handleUploadFotoRapat = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingFoto(true);
    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const compressedFile = await compressImageFile(files[i]);
        const filePath = `${kunjunganId}/${Date.now()}_${i}.jpg`;

        const { error: uploadErr } = await supabase.storage
          .from('dokumentasi-rapat')
          .upload(filePath, compressedFile, { cacheControl: '3600', upsert: false });

        if (uploadErr) {
          throw new Error(uploadErr.message);
        }

        const { data: pubUrl } = supabase.storage
          .from('dokumentasi-rapat')
          .getPublicUrl(filePath);

        uploadedUrls.push(pubUrl.publicUrl);
      }

      const updatedUrls = [...fotoRapatUrls, ...uploadedUrls];
      setFotoRapatUrls(updatedUrls);

      await supabase.from('kunjungan_notulen').upsert(
        {
          kunjungan_id: kunjunganId,
          isi_notulen: isiNotulen,
          rencana_tindak_lanjut: rencanaTindakLanjut,
          foto_rapat_urls: updatedUrls,
          submitted_by: currentUser?.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'kunjungan_id' }
      );
    } catch (err: any) {
      alert('Gagal mengunggah foto rapat: ' + err.message);
    } finally {
      setIsUploadingFoto(false);
      if (fotoInputRef.current) fotoInputRef.current.value = '';
    }
  };

  const handleRemoveFoto = async (urlToRemove: string) => {
    const filtered = fotoRapatUrls.filter((u) => u !== urlToRemove);
    setFotoRapatUrls(filtered);

    await supabase
      .from('kunjungan_notulen')
      .update({ foto_rapat_urls: filtered })
      .eq('kunjungan_id', kunjunganId);
  };

  const handleSaveNotulen = async (submitToPimpinan: boolean) => {
    if (submitToPimpinan && (!isiNotulen.trim() || !rencanaTindakLanjut.trim())) {
      alert('Harap lengkapi Notulen Kunjungan dan Rencana Tindak Lanjut sebelum mengajukan approval.');
      return;
    }

    setIsSavingNotulen(true);

    const { error: notulenErr } = await supabase.from('kunjungan_notulen').upsert(
      {
        kunjungan_id: kunjunganId,
        isi_notulen: isiNotulen.trim(),
        rencana_tindak_lanjut: rencanaTindakLanjut.trim(),
        foto_rapat_urls: fotoRapatUrls,
        submitted_by: currentUser?.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'kunjungan_id' }
    );

    if (notulenErr) {
      setIsSavingNotulen(false);
      alert('Gagal menyimpan notulen: ' + notulenErr.message);
      return;
    }

    if (submitToPimpinan) {
      await supabase
        .from('kunjungan')
        .update({ status_proses: 'MENUNGGU_APPROVAL' })
        .eq('id', kunjunganId);

      const assigneeToFree = kunjungan.assigned_to || currentUser?.id;
      if (assigneeToFree) {
        await supabase
          .from('profiles')
          .update({ is_available: true, busy_until: null, busy_note: null })
          .eq('id', assigneeToFree);
      }

      await recordAuditLog(
        'SUBMITTED',
        'Notulen Diajukan ke Pimpinan',
        `Notulen, rencana tindak lanjut, dan ${fotoRapatUrls.length} foto dokumentasi diajukan untuk approval akhir.`
      );
    } else {
      await recordAuditLog(
        'DRAFT_SAVED',
        'Draf Notulen Disimpan',
        `Pembaruan draf notulen (${fotoRapatUrls.length} foto terlampir).`
      );
    }

    setIsSavingNotulen(false);
    alert(
      submitToPimpinan
        ? 'Notulen & dokumentasi berhasil diajukan untuk Approval Pimpinan!'
        : 'Draf notulen berhasil disimpan.'
    );
    await fetchAllSessionData();
  };

  // ==========================================
  // AKSI PIMPINAN: APPROVAL AKHIR / REVISI
  // ==========================================
  const handlePimpinanDecision = async (approved: boolean) => {
    if (currentUser?.role !== 'PIMPINAN') {
      alert('Akses ditolak: Hanya akun dengan role PIMPINAN yang dapat melakukan approval akhir.');
      return;
    }

    setIsApprovingPimpinan(true);

    const { error } = await supabase
      .from('kunjungan')
      .update({
        status_proses: approved ? 'SELESAI' : 'DITUGASKAN',
        catatan_pimpinan: catatanPimpinan.trim() || null,
      })
      .eq('id', kunjunganId);

    if (!error && approved) {
      await supabase
        .from('kunjungan_notulen')
        .update({
          approved_by: currentUser?.id,
          approved_at: new Date().toISOString(),
        })
        .eq('kunjungan_id', kunjunganId);
    }

    if (!error) {
      await recordAuditLog(
        approved ? 'APPROVED' : 'REVISION',
        approved ? 'Disetujui Pimpinan (Selesai)' : 'Dikembalikan untuk Revisi',
        catatanPimpinan.trim()
          ? `Catatan pimpinan: "${catatanPimpinan.trim()}"`
          : approved
          ? 'Seluruh berkas dan notulen kunjungan telah disetujui.'
          : 'Pimpinan meminta perbaikan pada notulen kunjungan.'
      );
    }

    setIsApprovingPimpinan(false);

    if (error) {
      alert('Gagal memproses keputusan pimpinan: ' + error.message);
    } else {
      alert(
        approved
          ? 'Sesi kunjungan resmi disetujui dan selesai!'
          : 'Sesi dikembalikan ke tim pelaksana untuk revisi.'
      );
      await fetchAllSessionData();
    }
  };

  if (loading || !kunjungan) {
    return (
      <div className="flex h-screen bg-slate-50 font-sans selection:bg-blue-200 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center text-slate-500 font-medium">
          Memuat ruang kerja sesi kunjungan...
        </main>
      </div>
    );
  }

  const assignedMember = teamList.find((m) => m.id === kunjungan.assigned_to);
  const selectedMemberForNotif = teamList.find((m) => m.id === selectedAssigneeId);
  const isPdfSurat =
    kunjungan.surat_url && kunjungan.surat_url.split('?')[0].toLowerCase().endsWith('.pdf');

  const sessionLink =
    typeof window !== 'undefined' ? `${window.location.origin}/dashboard/kunjungan/${kunjunganId}` : '';

  const taskMessageText = `Halo *${
    selectedMemberForNotif?.nama_lengkap || 'Rekan Tim'
  }*,\n\nAnda ditugaskan untuk mendampingi & menyusun notulen kunjungan tamu ANRI berikut:\n• *Perwakilan Tamu:* ${
    kunjungan.nama_perwakilan
  } (${kunjungan.jumlah_rombongan} orang)\n• *Instansi:* ${
    kunjungan.instansi?.nama || '-'
  }\n• *Topik:* ${kunjungan.topik?.nama || '-'}\n• *Berkas Surat:* ${
    kunjungan.surat_url || '-'
  }\n\nSilakan akses ruang kerja Sitaris untuk mengisi notulen, rencana tindak lanjut, dan foto rapat:\n${sessionLink}`;

  const waHref = selectedMemberForNotif?.no_wa
    ? `https://wa.me/${formatWaNumber(selectedMemberForNotif.no_wa)}?text=${encodeURIComponent(
        taskMessageText
      )}`
    : null;

  const mailHref = selectedMemberForNotif?.email
    ? `mailto:${selectedMemberForNotif.email}?subject=${encodeURIComponent(
        `[Tugas Sitaris ANRI] Kunjungan ${kunjungan.instansi?.nama || kunjungan.nama_perwakilan}`
      )}&body=${encodeURIComponent(taskMessageText.replace(/\*/g, ''))}`
    : null;

  const isAdmin = currentUser?.role === 'ADMIN';
  const isPimpinan = currentUser?.role === 'PIMPINAN';
  const canEditWorkspace =
    isAdmin || (currentUser?.id === kunjungan.assigned_to && kunjungan.status_proses !== 'SELESAI');

  // Hitung status 4 langkah Lini Masa
  const statusProses = kunjungan.status_proses || 'MENUNGGU_VERIFIKASI';
  const isRejected = statusProses === 'DITOLAK';
  const step2Done = ['DITUGASKAN', 'MENUNGGU_APPROVAL', 'SELESAI'].includes(statusProses);
  const step3Assigned = Boolean(kunjungan.assigned_to);
  const step3Done = ['MENUNGGU_APPROVAL', 'SELESAI'].includes(statusProses);
  const step4Done = statusProses === 'SELESAI';

  const displayLogs = [
    {
      id: 'initial-submission',
      created_at: kunjungan.created_at || kunjungan.waktu_kunjungan,
      actor_name: kunjungan.nama_perwakilan,
      title: 'Pengajuan Kunjungan Dibuat',
      description: `${kunjungan.nama_perwakilan} (${kunjungan.jumlah_rombongan} orang) dari ${
        kunjungan.instansi?.nama || 'Umum'
      } mengajukan kunjungan.`,
      badgeColor: 'bg-slate-600',
    },
    ...auditLogs.map((log) => ({
      id: log.id,
      created_at: log.created_at,
      actor_name: log.actor_name || 'Sistem',
      title: log.title,
      description: log.description,
      badgeColor:
        log.action_type === 'APPROVED'
          ? 'bg-emerald-600'
          : log.action_type === 'REJECTED'
          ? 'bg-rose-600'
          : log.action_type === 'ASSIGNED'
          ? 'bg-blue-600'
          : log.action_type === 'SUBMITTED'
          ? 'bg-slate-900'
          : 'bg-slate-500',
    })),
  ];

  if (auditLogs.length === 0) {
    if (assignedMember) {
      displayLogs.push({
        id: 'fallback-assigned',
        created_at: kunjungan.waktu_kunjungan,
        actor_name: 'Admin',
        title: `Ditugaskan ke ${assignedMember.nama_lengkap || assignedMember.email}`,
        description: `Petugas pelaksana ditetapkan (${assignedMember.jabatan || 'Tim'}).`,
        badgeColor: 'bg-blue-600',
      });
    }
    if (notulenRecord?.updated_at) {
      displayLogs.push({
        id: 'fallback-notulen',
        created_at: notulenRecord.updated_at,
        actor_name: assignedMember?.nama_lengkap || 'Tim Pelaksana',
        title:
          statusProses === 'MENUNGGU_APPROVAL' || statusProses === 'SELESAI'
            ? 'Notulen Diajukan ke Pimpinan'
            : 'Draf Notulen Disimpan',
        description: 'Isian notulen dan dokumentasi rapat tercatat pada sistem.',
        badgeColor: 'bg-slate-900',
      });
    }
    if (notulenRecord?.approved_at) {
      displayLogs.push({
        id: 'fallback-approved',
        created_at: notulenRecord.approved_at,
        actor_name: 'Pimpinan',
        title: 'Disetujui Pimpinan (Selesai)',
        description: 'Sesi kunjungan telah resmi disetujui.',
        badgeColor: 'bg-emerald-600',
      });
    }
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans selection:bg-blue-200 overflow-hidden">
      {/* Sidebar Terpusat */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Top Navigation & Status Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-xs border border-slate-200/80">
            <div className="flex items-center gap-3">
              <Link
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all active:scale-95"
                href="/dashboard/kunjungan"
              >
                ← Kembali
              </Link>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                  Sesi Kunjungan: {kunjungan.nama_perwakilan}
                </h1>
                <p className="text-xs text-slate-500">
                  {kunjungan.instansi?.nama || 'Umum'} •{' '}
                  {new Date(kunjungan.waktu_kunjungan).toLocaleString('id-ID', {
                    dateStyle: 'full',
                    timeStyle: 'short',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center">
              <span className="text-xs text-slate-400 font-medium">Status Alur:</span>
              <span
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wide border ${
                  statusProses === 'SELESAI'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : statusProses === 'MENUNGGU_APPROVAL'
                    ? 'bg-slate-900 text-white border-slate-800'
                    : statusProses === 'DITUGASKAN'
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : statusProses === 'DITOLAK'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {statusProses.replace(/_/g, ' ')}
              </span>
            </div>
          </div>

          {/* Grid Utama */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* KOLOM KIRI (5 Kolom): Detail Pengajuan, Lini Masa & Preview Surat */}
            <div className="lg:col-span-5 space-y-6">
              {/* Kartu Detail Tamu */}
              <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-4">
                <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
                  <ClipboardListIcon className="w-4 h-4 text-blue-600" />
                  Informasi Pengajuan Tamu
                </h2>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-slate-400 font-medium">Perwakilan</p>
                    <p className="font-bold text-slate-800 text-sm mt-0.5">
                      {kunjungan.nama_perwakilan}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-medium">Jumlah Rombongan</p>
                    <p className="font-bold text-slate-800 text-sm mt-0.5">
                      {kunjungan.jumlah_rombongan} Orang
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-medium">Kontak / WhatsApp</p>
                    <p className="font-semibold text-slate-700 mt-0.5">{kunjungan.kontak || '-'}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-medium">Unit / PIC Dituju</p>
                    <p className="font-semibold text-blue-600 mt-0.5">
                      {kunjungan.pic_dituju || '-'}
                    </p>
                  </div>
                </div>

                <div className="text-xs pt-2 border-t border-slate-100">
                  <p className="text-slate-400 font-medium">Topik Kunjungan</p>
                  <p className="font-bold text-slate-800 mt-0.5">{kunjungan.topik?.nama || '-'}</p>
                </div>

                {kunjungan.tujuan && (
                  <div className="text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
                    <p className="text-slate-400 font-semibold mb-1">Deskripsi Kegiatan:</p>
                    <p className="text-slate-700 leading-relaxed">{kunjungan.tujuan}</p>
                  </div>
                )}
              </div>

              {/* KARTU LINI MASA & AUDIT LOG */}
              <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <ClockIcon className="w-4 h-4 text-blue-600" />
                    Lini Masa & Audit Log
                  </h2>
                  <p className="text-xs text-slate-400">
                    Status progres saat ini dan jejak aktivitas penanganan kunjungan
                  </p>
                </div>

                {/* Ringkasan 4 Tahap Progres */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl border bg-slate-50 border-slate-200/80">
                    <p className="font-extrabold text-slate-800">1. Pengajuan Masuk</p>
                    <p className="text-[11px] text-blue-600 font-medium mt-0.5">Tercatat di sistem</p>
                  </div>

                  <div
                    className={`p-3 rounded-xl border ${
                      isRejected
                        ? 'bg-rose-50/70 border-rose-200'
                        : step2Done
                        ? 'bg-slate-50 border-slate-200/80'
                        : 'bg-slate-50/60 border-slate-200/60'
                    }`}
                  >
                    <p
                      className={`font-extrabold ${
                        isRejected
                          ? 'text-rose-800'
                          : step2Done
                          ? 'text-slate-800'
                          : 'text-slate-600'
                      }`}
                    >
                      2. Verifikasi Admin
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 font-medium ${
                        isRejected
                          ? 'text-rose-600'
                          : step2Done
                          ? 'text-blue-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {isRejected
                        ? 'Ditolak Admin'
                        : step2Done
                        ? 'Terverifikasi Sah'
                        : 'Menunggu verifikasi'}
                    </p>
                  </div>

                  <div
                    className={`p-3 rounded-xl border ${
                      step3Done
                        ? 'bg-slate-50 border-slate-200/80'
                        : step3Assigned
                        ? 'bg-blue-50/60 border-blue-200'
                        : 'bg-slate-50/60 border-slate-200/60'
                    }`}
                  >
                    <p
                      className={`font-extrabold ${
                        step3Done
                          ? 'text-slate-800'
                          : step3Assigned
                          ? 'text-blue-800'
                          : 'text-slate-600'
                      }`}
                    >
                      3. Penugasan & Notulen
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 truncate font-medium ${
                        step3Done || step3Assigned ? 'text-blue-600' : 'text-slate-400'
                      }`}
                    >
                      {step3Done
                        ? 'Notulen selesai'
                        : step3Assigned
                        ? assignedMember?.nama_lengkap || 'Sudah di-assign'
                        : 'Belum di-assign'}
                    </p>
                  </div>

                  <div
                    className={`p-3 rounded-xl border ${
                      step4Done
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : statusProses === 'MENUNGGU_APPROVAL'
                        ? 'bg-blue-50/60 border-blue-200'
                        : 'bg-slate-50/60 border-slate-200/60'
                    }`}
                  >
                    <p
                      className={`font-extrabold ${
                        step4Done
                          ? 'text-emerald-800'
                          : statusProses === 'MENUNGGU_APPROVAL'
                          ? 'text-blue-800'
                          : 'text-slate-600'
                      }`}
                    >
                      4. Approval Pimpinan
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 font-medium ${
                        step4Done
                          ? 'text-emerald-700'
                          : statusProses === 'MENUNGGU_APPROVAL'
                          ? 'text-blue-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {step4Done
                        ? 'Selesai & Disetujui'
                        : statusProses === 'MENUNGGU_APPROVAL'
                        ? 'Menunggu Pimpinan'
                        : 'Belum diajukan'}
                    </p>
                  </div>
                </div>

                {/* Timeline Kronologis Detail */}
                <div className="pt-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                    Riwayat Jejak Aktivitas
                  </p>
                  <div className="relative pl-5 border-l-2 border-slate-200 space-y-4">
                    {displayLogs.map((item) => (
                      <div key={item.id} className="relative">
                        <span
                          className={`absolute -left-[25px] top-1 w-3 h-3 rounded-full ring-4 ring-white ${item.badgeColor}`}
                        />
                        <div className="bg-slate-50/90 border border-slate-200/70 rounded-xl p-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-800">{item.title}</p>
                            <span className="text-[10px] font-medium text-slate-400 shrink-0">
                              {new Date(item.created_at).toLocaleString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          {item.description && (
                            <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                              {item.description}
                            </p>
                          )}
                          <p className="text-[10px] text-slate-400 font-semibold mt-1.5">
                            Oleh: {item.actor_name}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Kartu Preview Surat Kunjungan */}
              <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <FileTextIcon className="w-4 h-4 text-blue-600" />
                    Preview Berkas Surat
                  </h2>
                  {kunjungan.surat_url && (
                    <a
                      href={kunjungan.surat_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      Buka Tab Baru ↗
                    </a>
                  )}
                </div>

                {kunjungan.surat_url ? (
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    {isPdfSurat ? (
                      <iframe
                        src={kunjungan.surat_url}
                        title="Preview Surat PDF"
                        className="w-full h-[420px]"
                      />
                    ) : (
                      <img
                        src={kunjungan.surat_url}
                        alt="Berkas Surat Kunjungan"
                        className="w-full max-h-[420px] object-contain mx-auto"
                      />
                    )}
                  </div>
                ) : (
                  <div className="p-8 text-center bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-500 font-semibold">
                    Tamu belum melampirkan file surat pada pengajuan ini.
                  </div>
                )}
              </div>
            </div>

            {/* KOLOM KANAN (7 Kolom): Panel Admin, Workspace Notulen & Approval Pimpinan */}
            <div className="lg:col-span-7 space-y-6">
              {/* PANEL 1: VERIFIKASI & PENUGASAN TIM (KHUSUS ADMIN) */}
              {isAdmin && (
                <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-5">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                      <ShieldCheckIcon className="w-4 h-4 text-blue-600" />
                      Panel Verifikasi & Penugasan Admin
                    </h2>
                    <p className="text-xs text-slate-400">
                      Verifikasi keabsahan surat lalu tugaskan anggota tim beserta estimasi jam bertugas
                    </p>
                  </div>

                  {/* Verifikasi Pengajuan & Nomor Surat */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Nomor Surat / Agenda Srikandi
                      </label>
                      <input
                        type="text"
                        value={nomorSuratInput}
                        onChange={(e) => setNomorSuratInput(e.target.value)}
                        placeholder="Contoh: B-123/ANRI/2026"
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isUpdatingAdmin}
                        onClick={() => handleVerifySubmission('VERIFIED')}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
                      >
                        <CheckIcon className="w-3.5 h-3.5" />
                        Verifikasi Sah
                      </button>
                      <button
                        type="button"
                        disabled={isUpdatingAdmin}
                        onClick={() => handleVerifySubmission('REJECTED')}
                        className="bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 py-2 px-3 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer"
                      >
                        Tolak
                      </button>
                    </div>
                  </div>

                  {/* Pilih Tim Tersedia & Estimasi Jam Selesai */}
                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Pilih Tim Pelaksana & Keterangan Jam Bertugas
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <select
                        value={selectedAssigneeId}
                        onChange={(e) => setSelectedAssigneeId(e.target.value)}
                        className="sm:col-span-8 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm bg-white text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">-- Pilih Anggota Tim --</option>
                        {teamList.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.is_available
                              ? '[Tersedia]'
                              : `[Bertugas${member.busy_until ? ` s.d. ${member.busy_until}` : ''}]`}{' '}
                            {member.nama_lengkap || member.email} ({member.jabatan || member.role})
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        value={busyUntilInput}
                        onChange={(e) => setBusyUntilInput(e.target.value)}
                        placeholder="S.d. jam (15:30)"
                        title="Estimasi selesai bertugas"
                        className="sm:col-span-4 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Preview Kartu Anggota yang Dipilih */}
                    {selectedMemberForNotif && (
                      <div className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200/80 p-3 rounded-xl">
                        <div className="flex items-center gap-3 min-w-0">
                          {selectedMemberForNotif.avatar_url ? (
                            <img
                              src={selectedMemberForNotif.avatar_url}
                              alt={selectedMemberForNotif.nama_lengkap}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                              {getInitials(
                                selectedMemberForNotif.nama_lengkap || selectedMemberForNotif.email
                              )}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">
                              {selectedMemberForNotif.nama_lengkap || selectedMemberForNotif.email}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate flex items-center gap-1.5 mt-0.5">
                              <span
                                className={`w-2 h-2 rounded-full inline-block ${
                                  selectedMemberForNotif.is_available
                                    ? 'bg-emerald-500'
                                    : 'bg-blue-500'
                                }`}
                              />
                              {selectedMemberForNotif.jabatan || 'Tim ANRI'} •{' '}
                              {selectedMemberForNotif.is_available
                                ? 'Saat ini tersedia'
                                : `Sedang bertugas${
                                    selectedMemberForNotif.busy_until
                                      ? ` s.d. ${selectedMemberForNotif.busy_until}`
                                      : ''
                                  }`}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isUpdatingAdmin || !selectedAssigneeId}
                          onClick={handleAssignTeam}
                          className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer shrink-0"
                        >
                          <UserPlusIcon className="w-3.5 h-3.5" />
                          Tugaskan
                        </button>
                      </div>
                    )}

                    {/* Tombol Pintas Kirim Tugas via WA & Email (Seragam Corporate Slate & Blue) */}
                    {selectedMemberForNotif && (
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        {waHref ? (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 bg-white hover:bg-blue-50 text-slate-800 hover:text-blue-700 border border-slate-200 hover:border-blue-300 px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95"
                          >
                            <MessageSquareIcon className="w-3.5 h-3.5 text-blue-600" />
                            Kirim Tugas via WhatsApp ({selectedMemberForNotif.no_wa})
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Nomor WA petugas belum diisi
                          </span>
                        )}

                        {mailHref && (
                          <a
                            href={mailHref}
                            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95"
                          >
                            <MailIcon className="w-3.5 h-3.5 text-blue-400" />
                            Kirim Tugas via Email
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Info Petugas yang Ditugaskan (Tampil untuk Non-Admin) */}
              {!isAdmin && (
                <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 flex items-center gap-3">
                  {assignedMember?.avatar_url ? (
                    <img
                      src={assignedMember.avatar_url}
                      alt={assignedMember.nama_lengkap}
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {assignedMember
                        ? getInitials(assignedMember.nama_lengkap || assignedMember.email)
                        : '?'}
                    </div>
                  )}
                  <div className="text-xs">
                    <p className="text-slate-400">Petugas Pelaksana Ditugaskan:</p>
                    <p className="font-bold text-slate-800 text-sm">
                      {assignedMember
                        ? `${assignedMember.nama_lengkap || assignedMember.email} (${
                            assignedMember.jabatan || 'Tim'
                          })`
                        : 'Belum ditugaskan oleh Admin'}
                    </p>
                    {assignedMember && !assignedMember.is_available && assignedMember.busy_until && (
                      <p className="text-[11px] text-blue-600 font-semibold mt-0.5">
                        Estimasi bertugas sampai jam {assignedMember.busy_until}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* PANEL 2: WORKSPACE NOTULEN, TINDAK LANJUT & FOTO RAPAT */}
              <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <EditIcon className="w-4 h-4 text-blue-600" />
                    Notulen Kunjungan, Tindak Lanjut & Dokumentasi Rapat
                  </h2>
                  <p className="text-xs text-slate-400">
                    Diisi oleh tim pelaksana yang ditugaskan sebelum diajukan ke Pimpinan
                  </p>
                </div>

                {kunjungan.catatan_pimpinan && (
                  <div className="bg-slate-50 border-l-4 border-blue-600 p-4 rounded-r-xl text-xs">
                    <p className="font-bold text-slate-900 mb-1">Catatan Pimpinan:</p>
                    <p className="text-slate-700">{kunjungan.catatan_pimpinan}</p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Ringkasan / Notulen Hasil Kunjungan
                  </label>
                  <textarea
                    rows={5}
                    disabled={!canEditWorkspace}
                    value={isiNotulen}
                    onChange={(e) => setIsiNotulen(e.target.value)}
                    placeholder="Tuliskan poin-poin pembahasan, pertanyaan tamu, dan hasil diskusi..."
                    className="w-full border border-slate-200 rounded-xl p-3.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Rencana Tindak Lanjut (Follow-Up)
                  </label>
                  <textarea
                    rows={3}
                    disabled={!canEditWorkspace}
                    value={rencanaTindakLanjut}
                    onChange={(e) => setRencanaTindakLanjut(e.target.value)}
                    placeholder="Tuliskan langkah tindak lanjut, disposisi surat balasan, atau jadwal pendampingan lanjutan..."
                    className="w-full border border-slate-200 rounded-xl p-3.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-600"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Dokumentasi Foto Rapat ({fotoRapatUrls.length} Foto)
                    </label>

                    {canEditWorkspace && (
                      <label className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-600 border border-slate-200 hover:border-blue-200 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all">
                        <CameraIcon className="w-3.5 h-3.5" />
                        {isUploadingFoto ? 'Mengompresi & Upload...' : 'Tambah Foto Rapat'}
                        <input
                          ref={fotoInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          disabled={isUploadingFoto}
                          onChange={handleUploadFotoRapat}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  {fotoRapatUrls.length === 0 ? (
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-400">
                      Belum ada foto dokumentasi rapat yang diunggah.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {fotoRapatUrls.map((url, idx) => (
                        <div
                          key={url}
                          className="group relative rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-100"
                        >
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            <img
                              src={url}
                              alt={`Dokumentasi Rapat ${idx + 1}`}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </a>
                          {canEditWorkspace && (
                            <button
                              type="button"
                              onClick={() => handleRemoveFoto(url)}
                              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/80 hover:bg-rose-600 text-white text-xs font-bold transition-colors cursor-pointer"
                              title="Hapus foto"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {canEditWorkspace && (
                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                    <button
                      type="button"
                      disabled={isSavingNotulen}
                      onClick={() => handleSaveNotulen(false)}
                      className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
                    >
                      <SaveIcon className="w-3.5 h-3.5" />
                      Simpan Draf
                    </button>

                    <button
                      type="button"
                      disabled={isSavingNotulen}
                      onClick={() => handleSaveNotulen(true)}
                      className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
                    >
                      <SendIcon className="w-3.5 h-3.5" />
                      {isSavingNotulen ? 'Mengirim...' : 'Ajukan Approval Pimpinan'}
                    </button>
                  </div>
                )}
              </div>

              {/* PANEL 3: APPROVAL AKHIR PIMPINAN (KHUSUS ROLE PIMPINAN) */}
              {isPimpinan && (
                <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                      <AwardIcon className="w-4 h-4 text-blue-600" />
                      Verifikasi & Approval Akhir Pimpinan
                    </h2>
                    <p className="text-xs text-slate-400">
                      Tinjau kesesuaian surat, notulen, tindak lanjut, dan dokumentasi sebelum menyetujui
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Catatan / Disposisi Pimpinan (Opsional)
                    </label>
                    <textarea
                      rows={2}
                      value={catatanPimpinan}
                      onChange={(e) => setCatatanPimpinan(e.target.value)}
                      placeholder="Tambahkan arahan atau catatan revisi jika diperlukan..."
                      className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      disabled={isApprovingPimpinan}
                      onClick={() => handlePimpinanDecision(false)}
                      className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
                    >
                      <RotateCcwIcon className="w-3.5 h-3.5" />
                      Kembalikan / Revisi
                    </button>

                    <button
                      type="button"
                      disabled={isApprovingPimpinan}
                      onClick={() => handlePimpinanDecision(true)}
                      className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
                    >
                      <CheckCircleIcon className="w-3.5 h-3.5" />
                      {isApprovingPimpinan
                        ? 'Memproses...'
                        : 'Approve & Selesaikan Kunjungan'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}