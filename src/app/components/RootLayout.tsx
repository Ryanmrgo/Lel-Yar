import { Outlet, useLocation } from 'react-router';
import { BottomNav } from './BottomNav';

export function RootLayout() {
  const location = useLocation();
  const hideBottomNav = location.pathname === '/ai-advisor';

  return (
    <div className="min-h-screen w-full bg-muted px-0 md:px-4 md:py-4 lg:py-6">
      <div className="mx-auto w-full h-[100dvh] md:h-[calc(100dvh-2rem)] lg:h-[calc(100dvh-3rem)] max-w-[480px] md:max-w-3xl lg:max-w-5xl bg-background shadow-2xl overflow-hidden relative md:rounded-3xl border border-primary/10">
        <Outlet />
        {!hideBottomNav && <BottomNav />}
      </div>
    </div>
  );
}