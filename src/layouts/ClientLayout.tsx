import { Outlet, Navigate } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { ClientSidebar } from '@/components/dashboard/ClientSidebar';
import { useAuth } from '@/hooks/useAuth';
import GlobalLoader from '@/components/GlobalLoader';
import { AnnouncementBell } from '@/components/dashboard/AnnouncementBell';

export default function ClientLayout() {
  const { user, loading, role } = useAuth();

  if (loading) return <GlobalLoader visible={true} />;
  if (!user) return <Navigate to="/login" replace />;
  if (role === 'admin') return <Navigate to="/admin" replace />;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <ClientSidebar />
        <div className="flex-1 flex flex-col">
          <header className="h-14 flex items-center border-b border-border/50 px-4 bg-card/50">
            <SidebarTrigger className="mr-4" />
            <span className="text-sm text-muted-foreground flex-1">Client Portal</span>
            <AnnouncementBell />
          </header>
          <main className="flex-1 p-4 md:p-6 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
