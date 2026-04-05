import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Progress } from '@/components/ui/progress';
import { Search, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TrackingPage() {
  const [trackingId, setTrackingId] = useState('');
  const [project, setProject] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleTrack = async () => {
    if (!trackingId.trim()) return;
    setLoading(true);
    setNotFound(false);

    const { data, error } = await supabase.from('projects')
      .select('tracking_id, title, status, progress, last_update_note, updated_at')
      .eq('tracking_id', trackingId.trim().toUpperCase())
      .single();

    setLoading(false);
    if (error || !data) {
      setNotFound(true);
      setProject(null);
    } else {
      setProject(data);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-foreground">Track Your <span className="text-primary">Project</span></h1>
          <p className="text-muted-foreground mt-2">Enter your tracking ID to see project status</p>
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="e.g. WS-10001"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
            className="bg-secondary border-border font-mono"
          />
          <Button onClick={handleTrack} className="neon-glow" disabled={loading}>
            <Search className="h-4 w-4" />
          </Button>
        </div>

        {notFound && (
          <p className="text-center text-destructive">No project found with this tracking ID.</p>
        )}

        {project && (
          <Card className="bg-card border-border/50">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-foreground">{project.title}</h2>
                <StatusBadge status={project.status} />
              </div>
              <p className="text-primary font-mono">{project.tracking_id}</p>

              <div>
                <p className="text-xs text-muted-foreground uppercase mb-1">Progress</p>
                <div className="flex items-center gap-3">
                  <Progress value={project.progress} className="h-3 flex-1" />
                  <span className="text-foreground font-bold">{project.progress}%</span>
                </div>
              </div>

              {project.last_update_note && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase">Latest Update</p>
                  <p className="text-foreground">{project.last_update_note}</p>
                </div>
              )}

              <p className="text-xs text-muted-foreground">Last updated: {new Date(project.updated_at).toLocaleString()}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
