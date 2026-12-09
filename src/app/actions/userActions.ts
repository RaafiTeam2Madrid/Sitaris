'use server';

import { createClient } from '@supabase/supabase-js';

function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Konfigurasi SUPABASE_SERVICE_ROLE_KEY belum ditambahkan di .env.local atau Environment Variables.'
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function registerUserAction(payload: {
  nama_lengkap: string;
  email: string;
  password: string;
  no_wa: string;
  jabatan: string;
}) {
  try {
    const supabaseAdmin = getSupabaseAdmin();

    const cleanEmail = payload.email.trim().toLowerCase();
    const cleanNama = payload.nama_lengkap.trim();
    const cleanNoWa = payload.no_wa.trim() || null;
    const cleanJabatan = payload.jabatan.trim();

    // 1. Buat akun di Supabase Auth sekaligus kirim user_metadata untuk trigger profiles
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: cleanEmail,
      password: payload.password,
      email_confirm: true,
      user_metadata: {
        nama_lengkap: cleanNama,
        no_wa: cleanNoWa,
        jabatan: cleanJabatan,
        role: 'USER',
        status_akun: 'PENDING',
      },
    });

    if (authError) {
      if (authError.message.toLowerCase().includes('already')) {
        return { success: false, error: 'Email tersebut sudah terdaftar di sistem.' };
      }
      return { success: false, error: authError.message };
    }

    if (!authData.user) {
      return { success: false, error: 'Gagal membuat akun autentikasi.' };
    }

    // 2. Pastikan data profil tersimpan lengkap dengan status default PENDING
    const { error: profileError } = await supabaseAdmin.from('profiles').upsert({
      id: authData.user.id,
      email: cleanEmail,
      nama_lengkap: cleanNama,
      no_wa: cleanNoWa,
      jabatan: cleanJabatan,
      role: 'USER',
      status_akun: 'PENDING',
      is_available: true,
    });

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      return { success: false, error: 'Gagal menyimpan data profil: ' + profileError.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Terjadi kesalahan server saat mendaftar.' };
  }
}

export async function getAllUsersAction() {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .order('email', { ascending: true });

    if (error) {
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message || 'Gagal mengambil daftar pengguna.', data: [] };
  }
}

export async function updateUserProfileAction(
  userId: string,
  updates: {
    nama_lengkap?: string;
    jabatan?: string;
    no_wa?: string | null;
    role?: 'ADMIN' | 'PIMPINAN' | 'USER';
    status_akun?: 'PENDING' | 'APPROVED' | 'REJECTED';
    is_available?: boolean;
    avatar_url?: string | null;
    busy_until?: string | null;
    busy_note?: string | null;
  }
) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin
      .from('profiles')
      .update(updates)
      .eq('id', userId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Gagal memperbarui data pengguna.' };
  }
}

export async function deleteUserAccountAction(userId: string) {
  try {
    const supabaseAdmin = getSupabaseAdmin();

    await supabaseAdmin.from('profiles').delete().eq('id', userId);
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(userId);

    if (authError) {
      return { success: false, error: authError.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Gagal menghapus akun pengguna.' };
  }
}