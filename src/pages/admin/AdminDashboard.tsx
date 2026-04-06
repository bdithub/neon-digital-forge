import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FolderKanban, DollarSign, Clock } from 'lucide-react';
import MiniLoader from '@/components/MiniLoader';
import VisitorAnalytics from '@/components/dashboard/VisitorAnalytics';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ clients: 0, projects: 0, revenue: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const [{ count: clientCount }, { count: projectCount }, { data: invoices }] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('projects').select('*', { count: 'exact', head: true }),
        supabase.from('invoices').select('total_amount, status'),
      ]);

      const revenue = invoices?.filter((i: any) => i.status === 'paid').reduce((sum: number, i: any) => sum + Number(i.total_amount), 0) || 0;
      const pending = invoices?.filter((i: any) => i.status !== 'paid').reduce((sum: number, i: any) => sum + Number(i.total_amount), 0) || 0;

      setStats({
        clients: clientCount || 0,
        projects: projectCount || 0,
        revenue,
        pending,
      });
      setLoading(false);
    };
    fetchStats();
  }, []);

  const cards = [
    { title: 'Total Clients', value: stats.clients, icon: Users, color: 'text-blue-400' },
    { title: 'Total Projects', value: stats.projects, icon: FolderKanban, color: 'text-primary' },
    { title: 'Total Revenue', value: `৳${stats.revenue.toLocaleString()}`, icon: DollarSign, color: 'text-green-400' },
    { title: 'Pending Amount', value: `৳${stats.pending.toLocaleString()}`, icon: Clock, color: 'text-yellow-400' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <MiniLoader size="md" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold text-foreground">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Card key={card.title} className="bg-card border-border/50 hover:border-primary/30 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <VisitorAnalytics />
    </div>
  );
}
