import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Progress } from '@/components/ui/progress';
import { CreditCard, FileText, Copy, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ProjectDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const [project, setProject] = useState<any>(null);
  const [invoice, setInvoice] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    supabase.from('projects').select('*').eq('id', id).single().then(({ data }) => setProject(data));
    supabase.from('invoices').select('*').eq('project_id', id).single().then(({ data }) => setInvoice(data));
  }, [id]);

  if (!project) return <div className="text-muted-foreground">Loading...</div>;

  const paid = Number(invoice?.paid_amount || 0);
  const total = Number(invoice?.total_amount || 0);
  const due = total - paid;
  const firstPayment = Number(invoice?.first_payment_amount || 0);
  const isPartial = invoice?.payment_type === 'partial';
  const secondPaymentLocked = isPartial && paid > 0 && paid < total && project.progress < 100;

  const copyPaymentLink = () => {
    if (!invoice?.payment_token) return;
    navigator.clipboard.writeText(`${window.location.origin}/pay/${invoice.payment_token}`);
    toast({ title: 'Payment link copied!' });
  };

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
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted-foreground uppercase">Total</p>
                <p className="text-foreground font-bold">৳{total.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Paid</p>
                <p className="text-green-400 font-bold">৳{paid.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Due</p>
                <p className="text-primary font-bold">৳{due.toLocaleString()}</p>
              </div>
            </div>

            {isPartial && firstPayment > 0 && (
              <div className="bg-secondary/50 rounded-lg p-3 border border-border/30 space-y-1">
                <p className="text-xs text-muted-foreground uppercase">Payment Stages</p>
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">1st Installment (Advance)</span>
                  <span className={paid >= firstPayment ? 'text-green-400' : 'text-foreground'}>৳{firstPayment.toLocaleString()} {paid >= firstPayment ? '✓' : ''}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">2nd Installment (Remaining)</span>
                  <span className={paid >= total ? 'text-green-400' : 'text-muted-foreground'}>
                    ৳{(total - firstPayment).toLocaleString()} {paid >= total ? '✓' : secondPaymentLocked ? '🔒' : ''}
                  </span>
                </div>
              </div>
            )}

            {secondPaymentLocked && (
              <div className="flex items-center gap-2 text-muted-foreground bg-secondary/30 rounded-lg p-3">
                <Lock className="h-4 w-4" />
                <span className="text-sm">Second payment unlocks when project reaches 100% completion</span>
              </div>
            )}

            <div className="flex gap-2">
              {invoice.status !== 'paid' && !secondPaymentLocked && (
                <Link to={`/client/payment/${invoice.id}`}>
                  <Button className="neon-glow"><CreditCard className="mr-2 h-4 w-4" /> Make Payment</Button>
                </Link>
              )}
              {invoice.payment_token && (
                <Button variant="outline" onClick={copyPaymentLink}>
                  <Copy className="mr-2 h-4 w-4" /> Copy Payment Link
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
