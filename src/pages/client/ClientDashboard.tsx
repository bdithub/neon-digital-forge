import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Progress } from '@/components/ui/progress';
import { FolderKanban, Clock, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Project {
  id: string; tracking_id: string; title: string; status: 'pending' | 'in_progress' | 'completed';
  progress: number; budget: number; created_at: string;
}

export default function ClientDashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from('projects').select('*').eq('client_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setProjects(data as any); });
  }, [user]);

  const active = projects.filter((p) => p.status === 'in_progress').length;
  const completed = projects.filter((p) => p.status === 'completed').length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">My Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
        <Card className="bg-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">Completed</CardTitle>
            <CheckCircle className="h-5 w-5 text-green-400" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-foreground">{completed}</div></CardContent>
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
