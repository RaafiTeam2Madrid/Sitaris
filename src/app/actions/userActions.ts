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

// ==========================================
// FITUR PENGAJUAN RESET PASSWORD (APPROVAL ADMIN)
// ==========================================

export async function requestPasswordResetAction(email: string) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      return { success: false, error: 'Masukkan alamat email yang terdaftar.' };
    }

    // Cek apakah email ada di tabel profiles
    const { data: profile, error: profileErr } = await supabaseAdmin
      .from('profiles')
      .select('id, email, nama_lengkap, status_akun')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (profileErr || !profile) {
      return {
        success: false,
        error: 'Email tersebut tidak terdaftar di sistem Sitaris.',
      };
    }

    if (profile.status_akun === 'PENDING') {
      return {
        success: false,
        error: 'Akun Anda masih menunggu persetujuan pendaftaran oleh Admin.',
      };
    }

    if (profile.status_akun === 'REJECTED') {
      return {
        success: false,
        error: 'Akun Anda berstatus ditolak. Silakan hubungi Admin.',
      };
    }

    // Cek apakah sudah ada pengajuan PENDING yang belum diproses
    const { data: existingReq } = await supabaseAdmin
      .from('password_reset_requests')
      .select('id')
      .eq('user_id', profile.id)
      .eq('status', 'PENDING')
      .maybeSingle();

    if (existingReq) {
      return {
        success: true,
        message:
          'Pengajuan reset password untuk email ini sudah tercatat dan sedang menunggu konfirmasi Admin.',
      };
    }

    const { error: insertErr } = await supabaseAdmin
      .from('password_reset_requests')
      .insert({
        user_id: profile.id,
        email: profile.email,
        status: 'PENDING',
      });

    if (insertErr) {
      return { success: false, error: 'Gagal mengirim pengajuan: ' + insertErr.message };
    }

    return {
      success: true,
      message:
        'Pengajuan reset password berhasil dikirim! Silakan konfirmasi ke Admin agar tautan reset dikirimkan ke WhatsApp Anda.',
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Terjadi kesalahan saat mengajukan reset password.',
    };
  }
}

export async function getPasswordResetRequestsAction() {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin
      .from('password_reset_requests')
      .select('*, profiles(nama_lengkap, jabatan, no_wa, role, avatar_url)')
      .in('status', ['PENDING', 'APPROVED'])
      .order('created_at', { ascending: false });

    if (error) {
      return { success: false, error: error.message, data: [] };
    }

    const normalized = (data || []).map((row: any) => ({
      ...row,
      profile: Array.isArray(row.profiles) ? row.profiles[0] : row.profiles,
    }));

    return { success: true, data: normalized };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Gagal memuat daftar pengajuan reset password.',
      data: [],
    };
  }
}

export async function approvePasswordResetAction(requestId: string, baseUrl: string) {
  try {
    const supabaseAdmin = getSupabaseAdmin();

    const { data: reqRow, error: reqErr } = await supabaseAdmin
      .from('password_reset_requests')
      .select('*, profiles(nama_lengkap, no_wa)')
      .eq('id', requestId)
      .single();

    if (reqErr || !reqRow) {
      return { success: false, error: 'Data pengajuan tidak ditemukan.' };
    }

    // Generate token recovery sekali pakai tanpa mengirim email otomatis
    const { data: linkData, error: linkErr } = await supabaseAdmin.auth.admin.generateLink({
      type: 'recovery',
      email: reqRow.email,
    });

    if (linkErr || !linkData?.properties?.hashed_token) {
      return {
        success: false,
        error: 'Gagal membuat tautan reset: ' + (linkErr?.message || 'Token tidak tersedia'),
      };
    }

    await supabaseAdmin
      .from('password_reset_requests')
      .update({
        status: 'APPROVED',
        updated_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    const cleanOrigin = baseUrl.replace(/\/$/, '');
    const resetLink = `${cleanOrigin}/reset-password?token_hash=${encodeURIComponent(
      linkData.properties.hashed_token
    )}&req_id=${encodeURIComponent(requestId)}`;

    const profile = Array.isArray(reqRow.profiles) ? reqRow.profiles[0] : reqRow.profiles;

    return {
      success: true,
      resetLink,
      email: reqRow.email,
      nama_lengkap: profile?.nama_lengkap || reqRow.email,
      no_wa: profile?.no_wa || null,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Gagal menyetujui reset password.',
    };
  }
}

export async function rejectPasswordResetAction(requestId: string) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin
      .from('password_reset_requests')
      .update({
        status: 'REJECTED',
        updated_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Gagal menolak pengajuan.' };
  }
}

export async function completePasswordResetAction(requestId: string) {
  try {
    if (!requestId) return { success: true };
    const supabaseAdmin = getSupabaseAdmin();
    await supabaseAdmin
      .from('password_reset_requests')
      .update({
        status: 'COMPLETED',
        updated_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    return { success: true };
  } catch {
    return { success: false };
  }
}