import type { ReactNode } from 'react';
import { MobileNav, Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export function Layout({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen bg-base">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar />
        <MobileNav />
        {user?.isGuest && (
          <p className="bg-surface-raised border-b border-border px-6 py-2 text-xs text-ink-muted">
            Demo account. The past submissions are sample data; code runs and AI answers are real. It is deleted after a
            day.{' '}
            <Link to="/signup" className="text-mint hover:underline">
              Create an account
            </Link>
          </p>
        )}
        <main className="flex-1 px-4 sm:px-6 py-6 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
