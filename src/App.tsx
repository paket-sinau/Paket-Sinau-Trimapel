import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ThemeProvider } from './contexts/ThemeContext';
import { apiRequest, restoreSessionUser, setAuthToken, signOutSession } from './lib/api';
import { resolveAssetUrl } from './lib/assetUrl';
import { getSupabaseBrowserConfig } from './lib/supabase';
import type { AuthUser, BadgeItem } from './types/domain';
import { AuthScreen } from './components/auth/AuthScreen';
import { StudentPortal } from './components/student/StudentPortal';
import { TeacherPortal } from './components/teacher/TeacherPortal';
import { AdminPortal } from './components/admin/AdminPortal';
import {
  BadgeCelebrationModal,
  ToastContainer,
  type ToastMessage,
} from './components/ui/ToastAndModal';

interface BootstrapStatusResponse {
  needsAdminSetup: boolean;
  supabaseConfigured: boolean;
}

export default function App() {
  const [bootLoading, setBootLoading] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [celebrationBadges, setCelebrationBadges] = useState<BadgeItem[]>([]);

  const pushToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const supabaseConfig = getSupabaseBrowserConfig();

  const loadBootstrapStatus = useCallback(async () => {
    setBootLoading(true);
    setBootError(null);
    if (!supabaseConfig.configured) {
      setBootLoading(false);
      return;
    }
    try {
      const [status, restoredUser] = await Promise.all([
        apiRequest<BootstrapStatusResponse>('/api/auth/bootstrap-status'),
        restoreSessionUser(),
      ]);
      setNeedsAdminSetup(status.needsAdminSetup);
      if (restoredUser) {
        setUser(restoredUser);
      }
    } catch (err) {
      setBootError((err as Error).message || 'Gagal terhubung ke server PAKET SINAU.');
    } finally {
      setBootLoading(false);
    }
  }, [supabaseConfig.configured]);

  useEffect(() => {
    void loadBootstrapStatus();
  }, [loadBootstrapStatus]);

  const handleLogout = useCallback(() => {
    void signOutSession().finally(() => {
      setAuthToken(null);
      setUser(null);
      setCelebrationBadges([]);
      void loadBootstrapStatus();
      pushToast('success', 'Anda telah keluar dari sesi belajar.');
    });
  }, [loadBootstrapStatus, pushToast]);

  const handleNewBadges = useCallback((badges: BadgeItem[]) => {
    if (badges.length > 0) {
      setCelebrationBadges(badges);
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider userId={user?.id ?? null}>
        <AnimatePresence mode="wait">
          {bootLoading ? (
            <motion.div
              key="boot-loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="min-h-screen pastel-mesh-canvas flex items-center justify-center p-6"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="glass-surface rounded-3xl p-8 max-w-sm w-full text-center space-y-3"
              >
                <img
                  src={resolveAssetUrl('/assets/aistudio/Logo_Pendidikan__Paket_Sinau__Elegan_30a82c1f.png')}
                  alt="Logo PAKET SINAU"
                  className="w-44 sm:w-52 h-auto aspect-[3/2] rounded-2xl object-contain bg-white border border-slate-200/70 p-2 mx-auto shadow-sm"
                />
                <h1 className="font-display text-lg font-bold text-slate-900">PAKET SINAU</h1>
                <p className="text-sm text-slate-600">Menyiapkan ruang belajar PAKET SINAU...</p>
              </motion.div>
            </motion.div>
          ) : !supabaseConfig.configured ? (
            <motion.div
              key="boot-config-missing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen pastel-mesh-canvas flex items-center justify-center p-6"
            >
              <div className="glass-surface rounded-3xl p-8 max-w-lg w-full text-center space-y-4">
                <img
                  src={resolveAssetUrl('/assets/aistudio/Logo_Pendidikan__Paket_Sinau__Elegan_30a82c1f.png')}
                  alt="Logo PAKET SINAU"
                  className="w-36 h-auto aspect-[3/2] rounded-2xl object-contain bg-white border border-slate-200/70 p-2 mx-auto shadow-sm"
                />
                <h1 className="font-display text-xl font-bold text-slate-900">Konfigurasi Supabase Belum Lengkap</h1>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Aplikasi memerlukan dua variabel lingkungan publik berikut sebelum dapat terhubung ke Supabase:
                </p>
                <div className="rounded-2xl bg-slate-900/5 border border-slate-200 px-4 py-3 text-left font-mono text-xs text-slate-800 space-y-1">
                  {supabaseConfig.missingVars.map((name) => (
                    <div key={name}>• {name}</div>
                  ))}
                </div>
                <p className="text-xs text-slate-500">
                  Tambahkan nilai publik tersebut pada file <code className="font-mono">.env</code> lokal atau GitHub Actions Variables, lalu muat ulang halaman.
                </p>
              </div>
            </motion.div>
          ) : bootError ? (
            <motion.div
              key="boot-error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen pastel-mesh-canvas flex items-center justify-center p-6"
            >
              <div className="glass-surface rounded-3xl p-8 max-w-md w-full text-center space-y-4">
                <h1 className="font-display text-xl font-bold text-slate-900">Koneksi Server Terputus</h1>
                <p className="text-sm text-slate-600">{bootError}</p>
                <button
                  type="button"
                  onClick={() => void loadBootstrapStatus()}
                  className="px-5 py-2.5 rounded-2xl theme-accent-gradient text-white text-sm font-semibold shadow-sm hover:opacity-95 cursor-pointer"
                >
                  Coba Lagi
                </button>
              </div>
            </motion.div>
          ) : !user ? (
            <motion.div
              key="auth-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <AuthScreen
                needsAdminSetup={needsAdminSetup}
                onLoginSuccess={(loggedInUser) => {
                  setNeedsAdminSetup(false);
                  setUser(loggedInUser);
                }}
                onToast={pushToast}
              />
            </motion.div>
          ) : user.role === 'peserta_didik' ? (
            <motion.div
              key={`student-${user.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <StudentPortal
                user={user}
                onUserUpdated={setUser}
                onLogout={handleLogout}
                onToast={pushToast}
                onNewBadges={handleNewBadges}
              />
            </motion.div>
          ) : user.role === 'guru' ? (
            <motion.div
              key={`teacher-${user.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <TeacherPortal
                user={user}
                onUserUpdated={setUser}
                onLogout={handleLogout}
                onToast={pushToast}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`admin-${user.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <AdminPortal user={user} onUserUpdated={setUser} onLogout={handleLogout} onToast={pushToast} />
            </motion.div>
          )}
        </AnimatePresence>

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <BadgeCelebrationModal
          badges={celebrationBadges}
          onClose={() => setCelebrationBadges([])}
        />
      </ThemeProvider>
    </MotionConfig>
  );
}
