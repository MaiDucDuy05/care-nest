'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from '@/i18n/routing';
import { ShopHeader } from './shop-header';
import { ShopFooter } from './shop-footer';
import { HealthHeader } from './health-header';
import { HealthFooter } from './health-footer';
import { CaregiverSidebarLayout } from './caregiver-sidebar-layout';
import { FloatingChatWidget } from '@/components/chat/floating-chat-widget';
import { getToken, getUserRoleFromToken } from '@/lib/api-client';

interface AppLayoutShellProps {
  children: React.ReactNode;
}

// Trang chỉ dành cho bệnh nhân tự theo dõi — tài khoản role CAREGIVER không
// được vào, luôn bị đẩy về /health/patients (khu vực riêng của họ).
const PATIENT_ONLY_PREFIXES = ['/health/dashboard', '/health/geofence', '/health/caregivers', '/subscription', '/activation', '/settings'];

export function AppLayoutShell({ children }: AppLayoutShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  // 3 phân hệ layout hoàn toàn riêng biệt:
  // 1. Chế độ Người Chăm Sóc (caregiver xem/giám sát bệnh nhân): /health/patients/*
  //    — sidebar dọc riêng, không dùng chung bất kỳ component layout nào với bệnh nhân.
  // 2. Phân hệ Dashboard Theo Dõi Sức Khỏe & IoT (bệnh nhân tự xem): /health/dashboard,
  //    /health/geofence, /health/caregivers, /subscription/*, /activation, /settings/*
  // 3. Phân hệ Sàn Thương Mại Điện Tử Y Tế: /, /shop/*, /orders/*, /auth/*
  const isCaregiverMode = pathname.startsWith('/health/patients');

  const isHealthDashboard =
    pathname.startsWith('/health') ||
    pathname.startsWith('/subscription') ||
    pathname.startsWith('/activation') ||
    pathname.startsWith('/settings');

  // Role CAREGIVER không có khái niệm "tự theo dõi" — chặn truy cập các
  // trang patient-only, đẩy họ về khu vực của mình. Tính đồng bộ (decode
  // JWT thuần, không gọi API) để không render nhầm nội dung patient dù
  // chỉ 1 khung hình trước khi redirect.
  const isBlockedForCaregiver =
    PATIENT_ONLY_PREFIXES.some((p) => pathname.startsWith(p)) && getUserRoleFromToken(getToken()) === 'CAREGIVER';

  useEffect(() => {
    if (isBlockedForCaregiver) {
      router.replace('/health/patients');
    }
  }, [isBlockedForCaregiver, router]);

  if (isBlockedForCaregiver) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-400 text-sm">
        Đang chuyển hướng...
      </div>
    );
  }

  if (isCaregiverMode) {
    return <CaregiverSidebarLayout>{children}</CaregiverSidebarLayout>;
  }

  if (isHealthDashboard) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 relative">
        <HealthHeader />
        <main className="flex-1">{children}</main>
        <HealthFooter />
        <FloatingChatWidget />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 relative">
      <ShopHeader />
      <main className="flex-1">{children}</main>
      <ShopFooter />
      <FloatingChatWidget />
    </div>
  );
}
