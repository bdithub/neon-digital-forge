import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Progress } from '@/components/ui/progress';
import { Link } from 'react-router-dom';

export default function ClientProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from('projects').select('*').eq('client_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setProjects(data); });
  }, [user]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">My Projects</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((p) => (
          <Link key={p.id} to={`/client/projects/${p.id}`}>
            <Card className="bg-card border-border/50 hover:border-primary/30 hover:-translate-y-1 transition-all duration-300 cursor-pointer">
              <CardContent className="pt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-foreground font-semibold">{p.title}</h3>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-sm text-primary font-mono">{p.tracking_id}</p>
                <div className="flex items-center gap-3">
                  <Progress value={p.progress} className="h-2 flex-1" />
                  <span className="text-sm text-muted-foreground">{p.progress}%</span>
                </div>
                <p className="text-sm text-muted-foreground">Budget: ৳{Number(p.budget).toLocaleString()}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
        {projects.length === 0 && <p className="text-muted-foreground col-span-2 text-center py-8">No projects yet</p>}
      </div>
    </div>
  );
}
