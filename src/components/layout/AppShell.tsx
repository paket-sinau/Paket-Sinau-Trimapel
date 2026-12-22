import React, { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { resolveAssetUrl } from '../../lib/assetUrl';
import type { AuthUser } from '../../types/domain';
import { ThemeMenu } from '../ui/ThemeMenu';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export function AppShell({
  user,
  navItems,
  activeMenu,
  onSelectMenu,
  onLogout,
  children,
}: {
  user: AuthUser;
  navItems: NavItem[];
  activeMenu: string;
  onSelectMenu: (id: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const roleLabel =
    user.role === 'admin_master'
      ? 'Admin Master'
      : user.role === 'guru'
        ? 'Guru Sekolah'
        : 'Peserta Didik';

  const currentNav = navItems.find((n) => n.id === activeMenu);
  const avatarSrc = resolveAssetUrl(user.avatarUrl || '/src/assets/images/avatar_student_3d_1796195368009.jpg');

  return (
    <div className="min-h-screen pastel-mesh-canvas flex text-slate-800">
      {/* Desktop Glass Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-white/80 bg-white/75 backdrop-blur-xl no-print">
        <div className="px-5 py-4 border-b border-slate-200/60 flex flex-col items-center text-center gap-1.5">
          <img
            src={resolveAssetUrl('/assets/aistudio/Logo_Pendidikan__Paket_Sinau__Elegan_30a82c1f.png')}
            alt="Logo PAKET SINAU"
            referrerPolicy="no-referrer"
            className="w-full max-w-[164px] h-auto aspect-[3/2] rounded-2xl object-contain bg-white border border-slate-200/70 p-1 shadow-xs"
          />
          <p className="text-[11px] font-semibold theme-accent-text tracking-wide truncate max-w-full">Teman Belajar TKA</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1" aria-label="Navigasi Utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeMenu;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMenu(item.id)}
                className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-colors text-left cursor-pointer ${
                  active ? 'text-white' : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="app-sidebar-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-2xl theme-accent-gradient shadow-md"
                    aria-hidden="true"
                  />
                )}
                <Icon className={`relative z-10 w-4 h-4 shrink-0 ${active ? 'text-white' : 'theme-accent-text'}`} />
                <span className="relative z-10 truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200/60 space-y-3">
          <div className="flex items-center gap-2.5 px-1">
            <img
              src={avatarSrc}
              alt={user.fullName}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-xl object-cover border border-white shadow-xs shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">{user.fullName}</p>
              <p className="text-[11px] text-slate-500 truncate">
                {roleLabel}
                {user.schoolName ? ` · ${user.schoolName}` : ''}
              </p>
            </div>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-2xl bg-white/85 border border-slate-200/70 text-xs font-semibold text-slate-700 hover:bg-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-500" />
            <span>Keluar</span>
          </motion.button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative w-72 max-w-[82vw] bg-white/95 backdrop-blur-xl h-full flex flex-col border-r border-white z-50 shadow-2xl"
            >
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src={resolveAssetUrl('/assets/aistudio/Logo_Pendidikan__Paket_Sinau__Elegan_30a82c1f.png')}
                    alt="Logo PAKET SINAU"
                    className="h-11 w-auto aspect-[3/2] rounded-xl object-contain bg-white border border-slate-200/70 p-0.5 shadow-xs shrink-0"
                  />
                  <span className="font-display font-bold text-slate-900">PAKET SINAU</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="p-1.5 rounded-xl bg-slate-100 text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = item.id === activeMenu;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectMenu(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-colors text-left cursor-pointer ${
                        active
                          ? 'theme-accent-gradient text-white shadow-sm'
                          : 'text-slate-700 hover:bg-slate-100/70'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>Keluar</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/75 backdrop-blur-xl border-b border-white/80 px-4 sm:px-8 h-16 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 rounded-xl bg-white/85 border border-slate-200/80 text-slate-700 hover:bg-white cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold theme-accent-text truncate">
                {roleLabel}
                {user.schoolName ? ` · ${user.schoolName}` : ' · Pusat Nasional'}
              </p>
              <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">
                {currentNav?.label || 'Beranda'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeMenu align="right" compact />

            <div className="hidden sm:flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-2xl bg-white/85 border border-white shadow-xs">
              <img
                src={avatarSrc}
                alt={user.fullName}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-xl object-cover"
              />
              <div className="text-left">
                <p className="text-xs font-bold text-slate-900 whitespace-nowrap leading-tight">
                  {user.fullName}
                </p>
                <p className="text-[11px] text-slate-500 whitespace-nowrap leading-tight">
                  @{user.username}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="lg:hidden px-3 py-1.5 rounded-xl bg-white/85 border border-slate-200/80 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMenu}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
