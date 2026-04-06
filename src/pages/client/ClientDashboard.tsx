import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { FolderKanban, Clock, CheckCircle, Wallet, CircleCheck, CircleAlert, Megaphone, X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Project {
  id: string; tracking_id: string; title: string; status: 'pending' | 'in_progress' | 'completed';
  progress: number; budget: number; created_at: string;
}

interface Invoice {
  id: string; total_amount: number; paid_amount: number;
}

interface Announcement {
  id: string; title: string; message: string; type: string; created_at: string;
}

export default function ClientDashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [latestAnnouncement, setLatestAnnouncement] = useState<Announcement | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('projects').select('*').eq('client_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setProjects(data as any); });
    supabase.from('invoices').select('id, total_amount, paid_amount').eq('client_id', user.id)
      .then(({ data }) => { if (data) setInvoices(data as any); });

    // Fetch latest unread announcement
    const fetchAnnouncement = async () => {
      const { data: announcements } = await supabase.from('announcements').select('*').eq('status', 'active').order('created_at', { ascending: false }).limit(5);
      const { data: reads } = await supabase.from('announcement_reads').select('announcement_id').eq('user_id', user.id);
      const readSet = new Set((reads || []).map((r: any) => r.announcement_id));
      const unread = (announcements || []).find((a: any) => !readSet.has(a.id));
      if (unread) setLatestAnnouncement(unread as any);
    };
    fetchAnnouncement();
  }, [user]);

  const active = projects.filter((p) => p.status === 'in_progress').length;
  const completed = projects.filter((p) => p.status === 'completed').length;

  const totalSpent = invoices.reduce((s, i) => s + Number(i.total_amount), 0);
  const totalPaid = invoices.reduce((s, i) => s + Number(i.paid_amount), 0);
  const totalDue = totalSpent - totalPaid;

  return (
    <div className="space-y-6">
      {/* Announcement Banner */}
      {latestAnnouncement && !bannerDismissed && (
        <div className="relative bg-primary/10 border border-primary/30 rounded-lg p-4 flex items-start gap-3">
          <Megaphone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-foreground text-sm">{latestAnnouncement.title}</span>
              <Badge className="bg-primary/20 text-primary text-[10px] px-1.5 py-0">NEW</Badge>
            </div>
            <p className="text-muted-foreground text-sm line-clamp-2">{latestAnnouncement.message}</p>
          </div>
          <button onClick={() => setBannerDismissed(true)} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <h1 className="text-2xl font-bold text-foreground">My Dashboard</h1>

      {/* Project Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="bg-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Projects</CardTitle>
            <FolderKanban className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-foreground">{projects.length}</div></CardContent>
        </Card>
        <Card className="bg-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">In Progress</CardTitle>
            <Clock className="h-5 w-5 text-blue-400" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-foreground">{active}</div></CardContent>
        </Card>
        <Card className="bg-card border-border/50 col-span-2 md:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">Completed</CardTitle>
            <CheckCircle className="h-5 w-5 text-green-400" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-foreground">{completed}</div></CardContent>
        </Card>
      </div>

      {/* Spending Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="bg-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Spent</CardTitle>
            <Wallet className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-foreground">৳{totalSpent.toLocaleString()}</div></CardContent>
        </Card>
        <Card className="bg-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Paid</CardTitle>
            <CircleCheck className="h-5 w-5 text-green-400" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-green-400">৳{totalPaid.toLocaleString()}</div></CardContent>
        </Card>
        <Card className="bg-card border-border/50 col-span-2 md:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Due</CardTitle>
            <CircleAlert className="h-5 w-5 text-red-400" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-red-400">৳{totalDue.toLocaleString()}</div></CardContent>
        </Card>
      </div>

      <h2 className="text-lg font-semibold text-foreground">My Projects</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((p) => (
          <Link key={p.id} to={`/client/projects/${p.id}`}>
            <Card className="bg-card border-border/50 hover:border-primary/30 hover:-translate-y-1 transition-all duration-300 cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-foreground text-base">{p.title}</CardTitle>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-sm text-primary font-mono">{p.tracking_id}</p>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Progress value={p.progress} className="h-2 flex-1" />
                  <span className="text-sm text-muted-foreground">{p.progress}%</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">Budget: ৳{Number(p.budget).toLocaleString()}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
        {projects.length === 0 && <p className="text-muted-foreground col-span-2 text-center py-8">No projects yet</p>}
      </div>
    </div>
  );
}
