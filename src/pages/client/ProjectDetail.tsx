import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Zap, FileText, Lock, AlertTriangle, RotateCcw, Star, Send, Clock, CheckCircle } from 'lucide-react';
import { ProjectCredentials } from '@/components/dashboard/ProjectCredentials';
import { toast } from 'sonner';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [invoice, setInvoice] = useState<any>(null);
  const [refunds, setRefunds] = useState<any[]>([]);
  const [pendingPayments, setPendingPayments] = useState<any[]>([]);
  const [review, setReview] = useState<any>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewMessage, setReviewMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase.from('projects').select('*').eq('id', id).single().then(({ data }) => setProject(data));
    supabase.from('invoices').select('*').eq('project_id', id).single().then(({ data }) => {
      setInvoice(data);
      if (data) {
        supabase.from('refunds').select('*').eq('invoice_id', data.id).order('created_at', { ascending: false }).then(({ data: r }) => setRefunds(r || []));
        supabase.from('invoice_payments').select('id, status, amount').eq('invoice_id', data.id).eq('status', 'pending').then(({ data: pp }) => setPendingPayments(pp || []));
      }
    });
    // Fetch existing review
    supabase.from('reviews' as any).select('*').eq('project_id', id).maybeSingle().then(({ data }) => {
      if (data) setReview(data);
    });
  }, [id]);

  const submitReview = async () => {
    if (!reviewMessage.trim()) {
      toast.error('Please write a review message');
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !id) return;
    setSubmitting(true);
    const { data, error } = await supabase.from('reviews' as any).insert({
      client_id: user.id,
      project_id: id,
      rating: reviewRating,
      message: reviewMessage.trim(),
    }).select().single();
    setSubmitting(false);
    if (error) {
      toast.error('Failed to submit review');
    } else {
      setReview(data);
      toast.success('Review submitted successfully!');
    }
  };

  if (!project) return <div className="text-muted-foreground">Loading...</div>;

  const isCancelled = project.status === 'cancelled' || project.status === 'refunded';
  const hasPendingPayment = pendingPayments.length > 0;
  const paid = Number(invoice?.paid_amount || 0);
  const total = Number(invoice?.total_amount || 0);
  const due = total - paid;
  const firstPayment = Number(invoice?.first_payment_amount || 0);
  const isPartial = invoice?.payment_type === 'partial';
  const secondPaymentLocked = isPartial && paid > 0 && paid < total && project.progress < 100;
  const totalRefunded = refunds.reduce((s, r) => s + Number(r.amount), 0);
  const canReview = project.status === 'completed' && project.progress === 100 && !review;

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold text-foreground">{project.title}</h1>
      <p className="text-primary font-mono">{project.tracking_id}</p>

      {/* Cancellation Notice */}
      {isCancelled && (
        <Card className="bg-red-500/10 border-red-500/30">
          <CardContent className="pt-6 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-red-400 font-medium">
                {project.status === 'refunded' ? 'This project has been cancelled and refunded.' : 'This project has been cancelled.'}
              </p>
              {project.cancel_reason && <p className="text-muted-foreground text-sm mt-1">Reason: {project.cancel_reason}</p>}
              {project.cancelled_at && <p className="text-muted-foreground text-sm">Cancelled on: {new Date(project.cancelled_at).toLocaleDateString()}</p>}
            </div>
          </CardContent>
        </Card>
      )}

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
          {project.description && <div><p className="text-xs text-muted-foreground uppercase">Description</p><p className="text-foreground">{project.description}</p></div>}
          {project.last_update_note && <div><p className="text-xs text-muted-foreground uppercase">Last Update</p><p className="text-foreground">{project.last_update_note}</p></div>}
        </CardContent>
      </Card>

      {invoice && (
        <Card className="bg-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-foreground flex items-center gap-2"><FileText className="h-5 w-5" /> Invoice</CardTitle>
            <StatusBadge status={invoice.status} />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div><p className="text-xs text-muted-foreground uppercase">Total</p><p className="text-foreground font-bold">৳{total.toLocaleString()}</p></div>
              <div><p className="text-xs text-muted-foreground uppercase">Paid</p><p className="text-green-400 font-bold">৳{paid.toLocaleString()}</p></div>
              <div><p className="text-xs text-muted-foreground uppercase">Due</p><p className="text-primary font-bold">৳{due.toLocaleString()}</p></div>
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

            {secondPaymentLocked && !isCancelled && (
              <div className="flex items-center gap-2 text-muted-foreground bg-secondary/30 rounded-lg p-3">
                <Lock className="h-4 w-4" />
                <span className="text-sm">Second payment unlocks when project reaches 100% completion</span>
              </div>
            )}

            {/* Refund Info */}
            {refunds.length > 0 && (
              <div className="bg-orange-500/10 rounded-lg p-3 border border-orange-500/30 space-y-2">
                <p className="text-xs text-orange-400 uppercase font-medium flex items-center gap-1"><RotateCcw className="h-3 w-3" /> Refunds</p>
                {refunds.map((r) => (
                  <div key={r.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{r.refund_type === 'full' ? 'Full Refund' : 'Partial Refund'} {r.reason && `— ${r.reason}`}</span>
                    <span className="text-orange-400 font-medium">৳{Number(r.amount).toLocaleString()}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-bold border-t border-orange-500/20 pt-1">
                  <span className="text-foreground">Total Refunded</span>
                  <span className="text-orange-400">৳{totalRefunded.toLocaleString()}</span>
                </div>
              </div>
            )}

            {/* Payment Status UI */}
            {invoice.status === 'paid' && (
              <div className="flex items-center gap-3 bg-green-500/10 rounded-lg p-4 border border-green-500/30">
                <CheckCircle className="h-6 w-6 text-green-400 shrink-0" />
                <div>
                  <p className="text-green-400 font-medium">Payment Completed</p>
                  <p className="text-sm text-muted-foreground">All payments have been received. Thank you!</p>
                </div>
              </div>
            )}

            {!isCancelled && invoice.status !== 'paid' && hasPendingPayment && (
              <div className="flex items-center gap-3 bg-yellow-500/10 rounded-lg p-4 border border-yellow-500/30">
                <Clock className="h-6 w-6 text-yellow-400 shrink-0 animate-pulse" />
                <div>
                  <p className="text-yellow-400 font-medium">Payment Pending Approval</p>
                  <p className="text-sm text-muted-foreground">Your payment is under review. Please wait for admin approval.</p>
                </div>
              </div>
            )}

            {!isCancelled && invoice.status !== 'paid' && !secondPaymentLocked && !hasPendingPayment && invoice.payment_token && (
              <Button 
                className="w-full neon-glow" 
                onClick={() => navigate(`/pay/${invoice.payment_token}`)}
              >
                <Zap className="mr-2 h-4 w-4" /> Make Payment
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Credentials Section */}
      {id && <ProjectCredentials projectId={id} isAdmin={false} />}

      {/* Review Section */}
      {canReview && (
        <Card className="bg-card border-border/50">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Star className="h-5 w-5" /> Submit Review
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase mb-2">Rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button key={r} onClick={() => setReviewRating(r)} className="p-0.5">
                    <Star className={`h-6 w-6 transition-colors ${r <= reviewRating ? 'fill-primary text-primary' : 'text-muted-foreground/30'}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase mb-2">Your Review</p>
              <Textarea
                placeholder="Share your experience working with us..."
                value={reviewMessage}
                onChange={(e) => setReviewMessage(e.target.value)}
                maxLength={1000}
              />
            </div>
            <Button className="w-full" onClick={submitReview} disabled={submitting}>
              <Send className="mr-2 h-4 w-4" /> {submitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Existing Review Display */}
      {review && (
        <Card className="bg-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-foreground flex items-center gap-2">
              <Star className="h-5 w-5" /> Your Review
            </CardTitle>
            <StatusBadge status={review.status === 'approved' ? 'completed' : review.status === 'rejected' ? 'cancelled' : 'pending'} />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((r) => (
                <Star key={r} className={`h-5 w-5 ${r <= review.rating ? 'fill-primary text-primary' : 'text-muted-foreground/30'}`} />
              ))}
            </div>
            <p className="text-foreground">{review.message}</p>
            <p className="text-xs text-muted-foreground">Submitted on {new Date(review.created_at).toLocaleDateString()}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
