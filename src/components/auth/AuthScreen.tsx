import React, { useEffect, useState } from 'react';
import { BookOpen, ExternalLink, Eye, EyeOff, Gift, GraduationCap, KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { apiRequest, setAuthToken } from '../../lib/api';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { USERNAME_RULE_HINT, validateUsername } from '../../utils/username';
import type { AuthUser, PublicSchoolOption } from '../../types/domain';
import { ThemeMenu } from '../ui/ThemeMenu';

export function AuthScreen({
  needsAdminSetup,
  onLoginSuccess,
  onToast,
}: {
  needsAdminSetup: boolean;
  onLoginSuccess: (user: AuthUser) => void;
  onToast: (type: 'success' | 'error', msg: string) => void;
}) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Student self-registration state
  const [schools, setSchools] = useState<PublicSchoolOption[]>([]);
  const [regFullName, setRegFullName] = useState('');
  const [regSchoolId, setRegSchoolId] = useState('');
  const [regNewSchoolName, setRegNewSchoolName] = useState('');
  const [regClassId, setRegClassId] = useState('');
  const [regCustomClassName, setRegCustomClassName] = useState('6A');
  const [regNisn, setRegNisn] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // First-run Admin Master setup state
  const [adminFullName, setAdminFullName] = useState('');
  const [adminUsername, setAdminUsername] = useState('admin');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  useEffect(() => {
    if (needsAdminSetup) return;
    let active = true;
    void apiRequest<{ schools: PublicSchoolOption[] }>('/api/auth/public-schools')
      .then((res) => {
        if (!active) return;
        setSchools(res.schools);
        if (res.schools.length > 0) {
          setRegSchoolId(res.schools[0].id);
          if (res.schools[0].classes.length > 0) {
            setRegClassId(res.schools[0].classes[0].id);
          }
        } else {
          setRegSchoolId('__new__');
        }
      })
      .catch(() => {
        if (active) setRegSchoolId('__new__');
      });
    return () => {
      active = false;
    };
  }, [needsAdminSetup]);

  const selectedSchoolObj = schools.find((s) => s.id === regSchoolId);

  const handleSchoolChange = (nextSchoolId: string) => {
    setRegSchoolId(nextSchoolId);
    if (nextSchoolId === '__new__') {
      setRegClassId('');
      return;
    }
    const found = schools.find((s) => s.id === nextSchoolId);
    setRegClassId(found?.classes[0]?.id || '');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      onToast('error', 'Isi username/email dan kata sandi kamu dulu ya.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      setAuthToken(res.token);
      onToast('success', `Selamat datang, ${res.user.fullName}!`);
      onLoginSuccess(res.user);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFullName.trim() || regFullName.trim().length < 2) {
      onToast('error', 'Nama lengkap minimal 2 karakter wajib diisi.');
      return;
    }
    const usernameCheck = validateUsername(regUsername);
    if (!usernameCheck.valid) {
      onToast('error', usernameCheck.error || 'Username tidak valid.');
      return;
    }
    const cleanUser = usernameCheck.username;
    if (regPassword.length < 6) {
      onToast('error', 'Kata sandi minimal 6 karakter.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      onToast('error', 'Konfirmasi kata sandi tidak cocok.');
      return;
    }
    const isNewSchool = regSchoolId === '__new__' || !regSchoolId;
    if (isNewSchool && regNewSchoolName.trim().length < 3) {
      onToast('error', 'Tuliskan nama sekolah minimal 3 karakter.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/register-student', {
        method: 'POST',
        body: JSON.stringify({
          fullName: regFullName.trim(),
          username: cleanUser,
          password: regPassword,
          email: regEmail.trim() || undefined,
          nisn: regNisn.trim() || undefined,
          schoolId: isNewSchool ? undefined : regSchoolId,
          newSchoolName: isNewSchool ? regNewSchoolName.trim() : undefined,
          classId: !isNewSchool && regClassId ? regClassId : undefined,
          className: isNewSchool || !regClassId ? regCustomClassName.trim() || '6A' : undefined,
        }),
      });
      setAuthToken(res.token);
      onToast('success', `Pendaftaran berhasil! Selamat belajar, ${res.user.fullName}!`);
      onLoginSuccess(res.user);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrapAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminFullName.trim() || !adminUsername.trim() || adminPassword.length < 6) {
      onToast('error', 'Lengkapi nama, username, dan password minimal 6 karakter.');
      return;
    }
    const adminUsernameCheck = validateUsername(adminUsername);
    if (!adminUsernameCheck.valid) {
      onToast('error', adminUsernameCheck.error || 'Username tidak valid.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/bootstrap-admin', {
        method: 'POST',
        body: JSON.stringify({
          fullName: adminFullName,
          username: adminUsernameCheck.username,
          email: adminEmail || undefined,
          password: adminPassword,
        }),
      });
      setAuthToken(res.token);
      onToast('success', 'Akun Admin Master berhasil dibuat dan diaktifkan.');
      onLoginSuccess(res.user);
    } catch (err) {
      onToast('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pastel-mesh-canvas flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-white/80 bg-white/75 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <img
              src={resolveAssetUrl('/assets/aistudio/Logo_Pendidikan__Paket_Sinau__Elegan_30a82c1f.png')}
              alt="Logo PAKET SINAU"
              referrerPolicy="no-referrer"
              className="h-11 sm:h-12 w-auto aspect-[3/2] rounded-xl object-contain bg-white border border-slate-200/70 px-1 py-0.5 shadow-xs shrink-0"
            />
            <div>
              <span className="font-display text-lg font-bold text-slate-900">PAKET SINAU</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs font-semibold theme-accent-text text-right leading-tight">
              Teman Belajar TKA Kamu
            </span>
            <ThemeMenu align="right" compact />
          </div>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Hero Column */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="order-2 lg:order-1 lg:col-span-7 glass-surface rounded-3xl flex flex-col justify-between overflow-hidden"
        >
          <div className="p-6 sm:p-8 pb-6">
            <p className="text-xs font-bold uppercase tracking-wider theme-accent-text mb-2.5">
              PAKET SINAU · Teman Belajar Kamu
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-3.5">
              Yuk, Siap-Siap Hadapi TKA!
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Belajar Bahasa Indonesia, Matematika, dan IPAS jadi lebih seru. Yuk, mulai belajar dan latihan bareng PAKET SINAU!
            </p>

            {/* 3 Main Subjects */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-sky-50/85 border border-sky-100 px-3.5 py-2.5">
                <p className="font-display text-sm font-bold text-sky-800">Bahasa Indonesia</p>
                <p className="text-xs text-slate-600 mt-0.5">Baca cerita seru &amp; pahami teks.</p>
              </div>
              <div className="rounded-2xl bg-violet-50/85 border border-violet-100 px-3.5 py-2.5">
                <p className="font-display text-sm font-bold text-violet-800">Matematika</p>
                <p className="text-xs text-slate-600 mt-0.5">Latih hitungan &amp; logika kamu.</p>
              </div>
              <div className="rounded-2xl bg-amber-50/85 border border-amber-100 px-3.5 py-2.5">
                <p className="font-display text-sm font-bold text-amber-800">IPAS</p>
                <p className="text-xs text-slate-600 mt-0.5">Eksplorasi sains di sekitar kamu.</p>
              </div>
            </div>

            {/* Motivation */}
            <p className="mt-5 rounded-2xl bg-gradient-to-r from-sky-50 via-violet-50 to-amber-50 border border-sky-100/80 px-4 py-3 text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
              &ldquo;Kamu nggak harus langsung jago. Yang penting berani coba, terus latihan, dan makin hebat tiap hari!&rdquo;
            </p>
          </div>

          <div className="relative flex-1 min-h-56 sm:min-h-72 bg-sky-50/70 border-t border-white/80">
            <img
              src={resolveAssetUrl('/src/assets/images/hero_welcome_3d_1796195365738.jpg')}
              alt="Siswa SD belajar bersama PAKET SINAU"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </motion.section>

        {/* Right Auth Form Column */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="order-1 lg:order-2 lg:col-span-5 flex flex-col justify-center gap-4"
        >
          {!needsAdminSetup && (
            <div className="badge-gratis-promo rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 border-2 border-white shadow-[0_10px_28px_-10px_rgba(217,119,6,0.55)] ring-1 ring-amber-400/70 px-4 py-3.5 sm:px-5 sm:py-4 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-amber-950 text-amber-300 flex items-center justify-center shrink-0 shadow-sm">
                <Gift className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-base sm:text-lg font-extrabold tracking-tight text-amber-950 leading-tight">
                  GRATIS UNTUK SISWA!
                </p>
                <p className="text-xs sm:text-sm font-medium text-amber-950/85 mt-0.5 leading-snug">
                  Nikmati fasilitas belajar dan latihan soal tanpa biaya.
                </p>
              </div>
            </div>
          )}

          <div className="glass-surface rounded-3xl p-6 sm:p-8">
            {needsAdminSetup ? (
              <div>
                <div className="flex items-center gap-2.5 text-sky-700 mb-2">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="text-sm font-semibold">Konfigurasi Awal Sistem</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">
                  Buat Akun Admin Master
                </h2>
                <p className="text-sm text-slate-600 mb-6">
                  Belum ada Admin Master terdaftar. Daftarkan akun pengelola pertama untuk mulai mengelola sekolah, guru, materi, dan paket ujian TKA.
                </p>

                <form onSubmit={handleBootstrapAdmin} className="space-y-4">
                  <div>
                    <label htmlFor="admin-fullname" className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Nama Lengkap Admin
                    </label>
                    <input
                      id="admin-fullname"
                      type="text"
                      required
                      value={adminFullName}
                      onChange={(e) => setAdminFullName(e.target.value)}
                      placeholder="Contoh: Fajar Hatmoko"
                      className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-username" className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Username Admin
                    </label>
                    <input
                      id="admin-username"
                      type="text"
                      required
                      value={adminUsername}
                      onChange={(e) => setAdminUsername(e.target.value)}
                      placeholder="admin"
                      className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Email (Opsional)
                    </label>
                    <input
                      id="admin-email"
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@paketsinau.id"
                      className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Kata Sandi Admin (min. 6 karakter)
                    </label>
                    <input
                      id="admin-password"
                      type="password"
                      required
                      minLength={6}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Masukkan kata sandi aman"
                      className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 text-white font-semibold text-sm shadow-md shadow-sky-200/70 hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
                  >
                    {loading ? 'Menyimpan...' : 'Aktifkan Admin Master'}
                  </button>
                </form>
              </div>
            ) : (
              <div>
                {/* Segmented Portal Mode Switch */}
                <div
                  role="tablist"
                  aria-label="Mode akses portal"
                  className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-slate-100/80 border border-white/80 mb-5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMode === 'login'}
                    onClick={() => setAuthMode('login')}
                    className={`relative flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      authMode === 'login'
                        ? 'theme-accent-text'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {authMode === 'login' && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-white shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <KeyRound className="relative z-10 w-3.5 h-3.5" />
                    <span className="relative z-10">Masuk Akun</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMode === 'register'}
                    onClick={() => setAuthMode('register')}
                    className={`relative flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      authMode === 'register'
                        ? 'theme-accent-text'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {authMode === 'register' && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-white shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <UserPlus className="relative z-10 w-3.5 h-3.5" />
                    <span className="relative z-10">Daftar Siswa</span>
                  </button>
                </div>

                <AnimatePresence mode="wait">
                {authMode === 'login' ? (
                  <motion.div
                    key="auth-login-panel"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.18 }}
                  >
                    <h2 className="font-display text-2xl font-bold text-slate-900 mb-1.5">
                      Siap Belajar Hari Ini?
                    </h2>
                    <p className="text-sm text-slate-600 mb-5">
                      Masuk pakai username atau email kamu. Bisa untuk siswa, guru, atau admin.
                    </p>

                    <form onSubmit={handleLogin} className="space-y-4">
                      <div>
                        <label htmlFor="login-identifier" className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Username atau Email
                        </label>
                        <input
                          id="login-identifier"
                          type="text"
                          required
                          autoComplete="username"
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="Ketik username atau email kamu"
                          className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                        />
                      </div>
                      <div>
                        <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Kata Sandi
                        </label>
                        <div className="relative">
                          <input
                            id="login-password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Ketik kata sandi kamu"
                            className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2.5 pr-11 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <motion.button
                        type="submit"
                        disabled={loading}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full py-3 px-4 rounded-2xl theme-accent-gradient text-white font-semibold text-sm shadow-md hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
                      >
                        {loading ? 'Sebentar ya...' : 'Yuk, Mulai Belajar!'}
                      </motion.button>
                    </form>

                    <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 theme-accent-text shrink-0" />
                        <span>Kamu siswa baru?</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setAuthMode('register')}
                        className="font-bold theme-accent-text hover:underline whitespace-nowrap cursor-pointer"
                      >
                        Aku Siswa Baru
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="auth-register-panel"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.18 }}
                  >
                    <h2 className="font-display text-2xl font-bold text-slate-900 mb-1.5">
                      Gabung Bareng PAKET SINAU!
                    </h2>
                    <p className="text-sm text-slate-600 mb-4">
                      Daftar sebentar biar kamu bisa belajar materi, latihan TKA, dan koleksi lencana.
                    </p>

                    <form onSubmit={handleRegisterStudent} className="space-y-3">
                      <div>
                        <label htmlFor="reg-fullname" className="block text-xs font-semibold text-slate-700 mb-1">
                          Nama Lengkap Siswa *
                        </label>
                        <input
                          id="reg-fullname"
                          type="text"
                          required
                          value={regFullName}
                          onChange={(e) => setRegFullName(e.target.value)}
                          placeholder="Contoh: Nadia Putri Pratama"
                          className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="reg-school" className="block text-xs font-semibold text-slate-700 mb-1">
                            Asal Sekolah *
                          </label>
                          <select
                            id="reg-school"
                            value={regSchoolId}
                            onChange={(e) => handleSchoolChange(e.target.value)}
                            className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                          >
                            {schools.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                            <option value="__new__">+ Sekolah Lainnya (Ketik Sendiri)</option>
                          </select>
                        </div>

                        {regSchoolId !== '__new__' && selectedSchoolObj && selectedSchoolObj.classes.length > 0 ? (
                          <div>
                            <label htmlFor="reg-class" className="block text-xs font-semibold text-slate-700 mb-1">
                              Kelas
                            </label>
                            <select
                              id="reg-class"
                              value={regClassId}
                              onChange={(e) => setRegClassId(e.target.value)}
                              className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                            >
                              {selectedSchoolObj.classes.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <div>
                            <label htmlFor="reg-custom-class" className="block text-xs font-semibold text-slate-700 mb-1">
                              Nama Kelas
                            </label>
                            <input
                              id="reg-custom-class"
                              type="text"
                              value={regCustomClassName}
                              onChange={(e) => setRegCustomClassName(e.target.value)}
                              placeholder="Contoh: 6A"
                              className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                            />
                          </div>
                        )}
                      </div>

                      {regSchoolId === '__new__' && (
                        <div>
                          <label htmlFor="reg-new-school" className="block text-xs font-semibold text-slate-700 mb-1">
                            Nama Sekolah Baru *
                          </label>
                          <input
                            id="reg-new-school"
                            type="text"
                            required
                            value={regNewSchoolName}
                            onChange={(e) => setRegNewSchoolName(e.target.value)}
                            placeholder="Contoh: SDN Nusantara 01"
                            className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="reg-nisn" className="block text-xs font-semibold text-slate-700 mb-1">
                            NISN (Opsional)
                          </label>
                          <input
                            id="reg-nisn"
                            type="text"
                            value={regNisn}
                            onChange={(e) => setRegNisn(e.target.value)}
                            placeholder="0012345678"
                            className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                          />
                        </div>
                        <div>
                          <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1">
                            Email (Opsional)
                          </label>
                          <input
                            id="reg-email"
                            type="email"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            placeholder="siswa@email.com"
                            className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="reg-username" className="block text-xs font-semibold text-slate-700 mb-1">
                          Username Masuk * (min. 4 karakter)
                        </label>
                        <input
                          id="reg-username"
                          type="text"
                          required
                          autoComplete="username"
                          value={regUsername}
                          onChange={(e) => setRegUsername(e.target.value)}
                          placeholder="contoh: nadia.putri"
                          className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                        />
                        <p className="text-[11px] text-slate-500 mt-1">{USERNAME_RULE_HINT}.</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 mb-1">
                            Kata Sandi * (min. 6)
                          </label>
                          <div className="relative">
                            <input
                              id="reg-password"
                              type={showRegPassword ? 'text' : 'password'}
                              required
                              minLength={6}
                              autoComplete="new-password"
                              value={regPassword}
                              onChange={(e) => setRegPassword(e.target.value)}
                              placeholder="Min. 6 karakter"
                              className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2 pr-9 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                            />
                            <button
                              type="button"
                              onClick={() => setShowRegPassword((prev) => !prev)}
                              aria-label={showRegPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                              {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-slate-700 mb-1">
                            Konfirmasi Sandi *
                          </label>
                          <input
                            id="reg-confirm-password"
                            type={showRegPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={regConfirmPassword}
                            onChange={(e) => setRegConfirmPassword(e.target.value)}
                            placeholder="Ulangi sandi"
                            className="w-full rounded-2xl border border-sky-200 bg-white/90 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                          />
                        </div>
                      </div>

                      <motion.button
                        type="submit"
                        disabled={loading}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full py-3 px-4 rounded-2xl theme-accent-gradient text-white font-semibold text-sm shadow-md hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
                      >
                        {loading ? 'Lagi Bikin Akun...' : 'Daftar & Gas Belajar!'}
                      </motion.button>
                    </form>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {!needsAdminSetup && (
            <aside
              aria-label="Promosi khusus guru"
              className="rounded-3xl bg-white/88 backdrop-blur-md border border-sky-200/90 shadow-[0_10px_28px_-14px_rgba(2,132,199,0.28)] p-5 sm:p-6"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-sky-100 border border-sky-200/80 text-sky-700 flex items-center justify-center shrink-0 mt-0.5">
                  <GraduationCap className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-sm sm:text-base font-extrabold tracking-tight text-slate-900">
                    KHUSUS BAPAK/IBU GURU
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1.5">
                    Bapak/Ibu Guru ingin mengetahui hasil dan nilai peserta didik secara lebih lengkap? Dapatkan akses informasi dan layanan khusus guru melalui Paket Sinau.
                  </p>
                  <a
                    href="https://lynk.id/paketsinau"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:from-sky-500 hover:to-blue-600 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 transition-all"
                  >
                    <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>INFO LAYANAN GURU</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-90" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </aside>
          )}
        </motion.section>
      </main>
    </div>
  );
}
