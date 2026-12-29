import React, { useEffect, useState } from 'react';
import { Lock, Save, Upload } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { normalizeStoredFileRef } from '../../utils/questionBank';
import {
  loadInteractivePrefs,
  saveInteractivePrefs,
} from '../../lib/interactivePrefs';
import type { AuthUser } from '../../types/domain';

export function ProfileSettingsView({
  user,
  onUserUpdated,
  onToast,
}: {
  user: AuthUser;
  onUserUpdated: (user: AuthUser) => void;
  onToast: (type: 'success' | 'error', msg: string) => void;
}) {
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email || '');
  const [nisn, setNisn] = useState(user.nisn || '');
  const [avatarStoragePath, setAvatarStoragePath] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user.avatarUrl);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(() => loadInteractivePrefs(user.id).reduceMotion);

  useEffect(() => {
    setFullName(user.fullName);
    setEmail(user.email || '');
    setNisn(user.nisn || '');
    setAvatarPreview(user.avatarUrl);
    setAvatarStoragePath(null);
    setReduceMotion(loadInteractivePrefs(user.id).reduceMotion);
  }, [user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'avatars');
    try {
      const uploaded = await apiRequest<{ storagePath: string; publicUrl: string }>('/api/files/upload', {
        method: 'POST',
        body: formData,
      });
      setAvatarStoragePath(normalizeStoredFileRef(uploaded.storagePath));
      setAvatarPreview(uploaded.publicUrl);
      onToast('success', 'Foto profil siap disimpan.');
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim() || null,
          nisn: user.role === 'peserta_didik' ? nisn.trim() || null : undefined,
          avatarUrl: avatarStoragePath ?? undefined,
        }),
      });
      setAvatarStoragePath(null);
      if (res.user) onUserUpdated(res.user);
      onToast('success', 'Profil berhasil diperbarui.');
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      onToast('error', 'Konfirmasi password baru tidak cocok.');
      return;
    }
    setSavingPassword(true);
    try {
      await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onToast('success', 'Kata sandi berhasil diperbarui.');
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="glass-surface rounded-3xl p-6">
        <h2 className="font-display text-lg font-bold text-slate-900 mb-1">Informasi Profil</h2>
        <p className="text-sm text-slate-500 mb-5">
          {user.role === 'admin_master'
            ? 'Perbarui nama lengkap, email, foto profil, dan kata sandi akun Admin Master.'
            : 'Perbarui data pribadi yang diizinkan. Identitas sekolah dikelola oleh Admin Master.'}
        </p>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl border border-slate-200 bg-blue-50 flex items-center justify-center overflow-hidden shrink-0">
              {avatarPreview ? (
                <img src={resolveAssetUrl(avatarPreview)} alt="Foto profil" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              ) : (
                <span className="font-display text-xl font-bold text-blue-700">
                  {user.fullName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Unggah Foto</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleAvatarUpload} className="sr-only" />
            </label>
          </div>

          <div>
            <label htmlFor="profile-fullname" className="block text-sm font-semibold text-slate-700 mb-1">
              Nama Lengkap
            </label>
            <input
              id="profile-fullname"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-username" className="block text-sm font-semibold text-slate-700 mb-1">
                Username
              </label>
              <input
                id="profile-username"
                type="text"
                disabled
                value={user.username}
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
              />
            </div>
            <div>
              <label htmlFor="profile-email" className="block text-sm font-semibold text-slate-700 mb-1">
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {user.role === 'peserta_didik' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-nisn" className="block text-sm font-semibold text-slate-700 mb-1">
                  NISN
                </label>
                <input
                  id="profile-nisn"
                  type="text"
                  value={nisn}
                  onChange={(e) => setNisn(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="profile-class" className="block text-sm font-semibold text-slate-700 mb-1">
                  Kelas
                </label>
                <input
                  id="profile-class"
                  type="text"
                  disabled
                  value={user.className || 'Belum ditetapkan'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="profile-school" className="block text-sm font-semibold text-slate-700 mb-1">
              Sekolah (Terkunci oleh Sistem)
            </label>
            <input
              id="profile-school"
              type="text"
              disabled
              value={user.schoolName || 'Pengelola Pusat'}
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white text-sm font-semibold shadow-sm hover:brightness-105 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{savingProfile ? 'Menyimpan...' : 'Simpan Profil'}</span>
          </button>
        </form>
      </section>

      <section className="glass-surface rounded-3xl p-6">
        <div className="flex items-center gap-2 text-slate-900 mb-1">
          <Lock className="w-5 h-5 text-sky-600" />
          <h2 className="font-display text-lg font-bold">Keamanan & Kata Sandi</h2>
        </div>
        <p className="text-sm text-slate-500 mb-5">
          Ganti kata sandi Anda secara berkala untuk menjaga keamanan akun.
        </p>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label htmlFor="curr-pass" className="block text-sm font-semibold text-slate-700 mb-1">
              Kata Sandi Saat Ini
            </label>
            <input
              id="curr-pass"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="new-pass" className="block text-sm font-semibold text-slate-700 mb-1">
              Kata Sandi Baru (min. 6 karakter)
            </label>
            <input
              id="new-pass"
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="confirm-pass" className="block text-sm font-semibold text-slate-700 mb-1">
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="confirm-pass"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
          >
            {savingPassword ? 'Memperbarui...' : 'Perbarui Kata Sandi'}
          </button>
        </form>
      </section>

      <section className="glass-surface rounded-3xl p-6 lg:col-span-2">
        <h2 className="font-display text-lg font-bold text-slate-900 mb-1">
          Preferensi Tampilan & Kenyamanan Belajar
        </h2>
        <p className="text-sm text-slate-500 mb-4">
          Pengaturan ini disimpan khusus untuk akun Anda di perangkat ini.
        </p>
        <label className="inline-flex items-start gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={reduceMotion}
            onChange={(e) => {
              const checked = e.target.checked;
              setReduceMotion(checked);
              const current = loadInteractivePrefs(user.id);
              saveInteractivePrefs(user.id, { ...current, reduceMotion: checked });
              onToast(
                'success',
                checked ? 'Mode Kurangi Gerakan diaktifkan.' : 'Animasi lembut diaktifkan kembali.'
              );
            }}
            className="mt-1 w-5 h-5 rounded border-slate-300 accent-sky-600 cursor-pointer"
          />
          <div>
            <span className="block text-sm font-bold text-slate-900">Kurangi Gerakan</span>
            <span className="block text-xs text-slate-600 leading-relaxed">
              Mengurangi animasi transisi dan menonaktifkan efek konfeti pada Video Interaktif serta Tantangan 60 Detik agar lebih nyaman dan ringan.
            </span>
          </div>
        </label>
      </section>
    </div>
  );
}
