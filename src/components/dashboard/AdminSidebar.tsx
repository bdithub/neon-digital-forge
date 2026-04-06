import { Users, FolderKanban, FileText, CreditCard, BarChart3, LogOut, Home, Settings, Receipt, Globe, MessageSquare, Search, Megaphone } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useLocation } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';

const items = [
  { title: 'Dashboard', url: '/admin', icon: Home },
  { title: 'Clients', url: '/admin/clients', icon: Users },
  { title: 'Projects', url: '/admin/projects', icon: FolderKanban },
  { title: 'Invoices', url: '/admin/invoices', icon: FileText },
  { title: 'Payments', url: '/admin/payments', icon: CreditCard },
  { title: 'Expenses', url: '/admin/expenses', icon: Receipt },
  { title: 'Accounting', url: '/admin/accounting', icon: BarChart3 },
  { title: 'Payment Settings', url: '/admin/payment-settings', icon: Settings },
  { title: 'Website', url: '/admin/website', icon: Globe },
  { title: 'Live Chat', url: '/admin/live-chat', icon: MessageSquare },
  { title: 'Chat Settings', url: '/admin/chat-settings', icon: Settings },
  { title: 'SEO Settings', url: '/admin/seo-settings', icon: Search },
  { title: 'Announcements', url: '/admin/announcements', icon: Megaphone },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const { signOut } = useAuth();

  return (
    <Sidebar collapsible="icon" className="border-border/50">
      <SidebarContent className="bg-card">
        <div className="p-4 border-b border-border/50">
          {!collapsed && (
            <h2 className="text-lg font-bold text-foreground">
              Websiy <span className="text-primary">Admin</span>
            </h2>
          )}
        </div>
        <SidebarGroup>
          <SidebarGroupLabel className="text-muted-foreground">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/admin'}
                      className="hover:bg-muted/50"
                      activeClassName="bg-primary/10 text-primary font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="bg-card border-t border-border/50 p-2">
        <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-primary-foreground" onClick={signOut}>
          <LogOut className="mr-2 h-4 w-4" />
          {!collapsed && 'Sign Out'}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
