import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Progress } from '@/components/ui/progress';
import { CreditCard, FileText } from 'lucide-react';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [invoice, setInvoice] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    supabase.from('projects').select('*').eq('id', id).single().then(({ data }) => setProject(data));
    supabase.from('invoices').select('*').eq('project_id', id).single().then(({ data }) => setInvoice(data));
  }, [id]);

  if (!project) return <div className="text-muted-foreground">Loading...</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold text-foreground">{project.title}</h1>
      <p className="text-primary font-mono">{project.tracking_id}</p>

      <Card className="bg-card border-border/50">
        <CardHeader><CardTitle className="text-foreground">Project Info</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><p className="text-xs text-muted-foreground uppercase">Status</p><StatusBadge status={project.status} /></div>
            <div><p className="text-xs text-muted-foreground uppercase">Budget</p><p className="text-foreground font-bold">৳{Number(project.budget).toLocaleString()}</p></div>
            <div><p className="text-xs text-muted-foreground uppercase">Payment Type</p><p className="text-foreground capitalize">{project.payment_type}</p></div>
            <div><p className="text-xs text-muted-foreground uppercase">Created</p><p className="text-foreground">{new Date(project.created_at).toLocaleDateString()}</p></div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase mb-1">Progress</p>
            <div className="flex items-center gap-3">
              <Progress value={project.progress} className="h-3 flex-1" />
              <span className="text-foreground font-bold">{project.progress}%</span>
            </div>
          </div>
          {project.description && (
            <div><p className="text-xs text-muted-foreground uppercase">Description</p><p className="text-foreground">{project.description}</p></div>
          )}
          {project.last_update_note && (
            <div><p className="text-xs text-muted-foreground uppercase">Last Update</p><p className="text-foreground">{project.last_update_note}</p></div>
          )}
        </CardContent>
      </Card>

      {invoice && (
        <Card className="bg-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-foreground flex items-center gap-2"><FileText className="h-5 w-5" /> Invoice</CardTitle>
            <StatusBadge status={invoice.status} />
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-foreground">Total: <span className="font-bold">৳{Number(invoice.total_amount).toLocaleString()}</span></p>
            <p className="text-muted-foreground capitalize">Payment Type: {invoice.payment_type}</p>
            {invoice.status !== 'paid' && (
              <Link to={`/client/payment/${invoice.id}`}>
                <Button className="neon-glow mt-2"><CreditCard className="mr-2 h-4 w-4" /> Make Payment</Button>
              </Link>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
