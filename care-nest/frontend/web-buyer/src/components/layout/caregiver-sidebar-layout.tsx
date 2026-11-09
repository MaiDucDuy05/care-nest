'use client';

import { useEffect, useState } from 'react';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import {
  HeartHandshake,
  Bell,
  ShoppingBag,
  LogOut,
  Menu,
  X,
  ShieldAlert,
} from 'lucide-react';
import { authService } from '@/services/auth.service';
import { getToken } from '@/lib/api-client';

interface CaregiverSidebarLayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/health/patients', label: 'Bệnh Nhân Của Tôi', icon: HeartHandshake },
  { href: '/settings/notifications', label: 'Cài Đặt Cảnh Báo', icon: Bell },
];

export function CaregiverSidebarLayout({ children }: CaregiverSidebarLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    authService
      .me()
      .then((res) => setEmail(res?.user?.email || ''))
      .catch(() => undefined);
  }, []);

  const isActive = (href: string) => pathname === href || (href !== '/health/patients' && pathname.startsWith(href));

  const handleLogout = async () => {
    await authService.logout().catch(() => undefined);
    router.push('/auth/login');
  };

  const sidebarContent = (
    <>
      <div className="flex items-center gap-2.5 px-5 py-6">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
          <HeartHandshake size={20} />
        </div>
        <div>
          <div className="text-base font-extrabold text-white leading-none">
            Care<span className="text-indigo-400">Nest</span>
          </div>
          <div className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-0.5">
            Chế Độ Người Chăm Sóc
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                active ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={18} className={active ? 'text-white' : 'text-slate-500'} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-3 space-y-1 border-t border-slate-800 pt-3 mt-3">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <ShoppingBag size={18} className="text-slate-500" />
          <span>Sàn Mua Sắm CareNest</span>
        </Link>
        {email && (
          <div className="px-3 py-2 text-xs text-slate-500 truncate" title={email}>
            {email}
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-950/40 transition-colors"
        >
          <LogOut size={18} />
          <span>Đăng xuất</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 flex-shrink-0 bg-slate-900 border-r border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile top bar + drawer */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2 text-white font-bold text-sm">
          <HeartHandshake size={18} className="text-indigo-400" />
          Chế Độ Người Chăm Sóc
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="p-1.5 text-slate-300">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-slate-900 flex flex-col pt-16">{sidebarContent}</div>
      )}

      <div className="flex-1 flex flex-col min-w-0 lg:pt-0 pt-14">
        <div className="bg-rose-950 text-rose-100 text-[11px] py-1 px-4 text-center hidden sm:block">
          <ShieldAlert size={11} className="inline mr-1 -mt-0.5" />
          CẤP CỨU Y TẾ: <strong className="text-white">115</strong> · Hỗ trợ IoT: <strong>1900-6868</strong>
        </div>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
