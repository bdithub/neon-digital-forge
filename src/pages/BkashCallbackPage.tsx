import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function BkashCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'processing' | 'success' | 'failed'>('processing');
  const [message, setMessage] = useState('');
  const [trxID, setTrxID] = useState('');

  useEffect(() => {
    const paymentID = params.get('paymentID');
    const bkashStatus = params.get('status');

    if (!paymentID) {
      setStatus('failed');
      setMessage('Invalid callback parameters.');
      return;
    }

    if (bkashStatus === 'cancel') {
      setStatus('failed');
      setMessage('Payment was cancelled.');
      return;
    }

    if (bkashStatus === 'failure') {
      setStatus('failed');
      setMessage('Payment failed. Please try again.');
      return;
    }

    const executePayment = async () => {
      try {
        const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
        const res = await fetch(
          `https://${projectId}.supabase.co/functions/v1/bkash-payment`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'callback', paymentID }),
          }
        );
        const data = await res.json();

        if (data.success) {
          setStatus('success');
          setTrxID(data.trxID || '');
          setMessage(`Payment of ৳${Number(data.amount).toLocaleString()} completed successfully!`);

          // Check if user is logged in — redirect to dashboard if so
          const { data: { session } } = await supabase.auth.getSession();
          if (session) {
            setTimeout(() => {
              navigate('/client/dashboard');
            }, 3000);
          } else {
            // For non-logged-in users, go to thank-you page
            const invoiceId = data.invoice_id;
            if (invoiceId) {
              const { data: inv } = await supabase
                .from('invoices')
                .select('*, projects(tracking_id)')
                .eq('id', invoiceId)
                .single();

              setTimeout(() => {
                navigate(`/thank-you?tracking=${(inv as any)?.projects?.tracking_id || ''}&paid=${data.amount}`);
              }, 3000);
            } else {
              setTimeout(() => {
                navigate(`/thank-you?paid=${data.amount}`);
              }, 3000);
            }
          }
        } else {
          setStatus('failed');
          setMessage(data.error || 'Payment execution failed.');
        }
      } catch (err: any) {
        setStatus('failed');
        setMessage(err.message || 'An error occurred.');
      }
    };

    executePayment();
  }, [params, navigate]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="bg-card border-border/50 max-w-md w-full">
        <CardContent className="pt-8 pb-8 text-center space-y-4">
          {status === 'processing' && (
            <>
              <Loader2 className="h-16 w-16 text-primary mx-auto animate-spin" />
              <h2 className="text-xl font-bold text-foreground">Processing Payment...</h2>
              <p className="text-muted-foreground">Please wait while we confirm your bKash payment.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
              <h2 className="text-xl font-bold text-foreground">Payment Successful!</h2>
              <p className="text-muted-foreground">{message}</p>
              {trxID && <p className="text-sm text-primary font-mono">TrxID: {trxID}</p>}
              <p className="text-xs text-muted-foreground">Redirecting...</p>
            </>
          )}

          {status === 'failed' && (
            <>
              <XCircle className="h-16 w-16 text-destructive mx-auto" />
              <h2 className="text-xl font-bold text-foreground">Payment Failed</h2>
              <p className="text-muted-foreground">{message}</p>
              <Button variant="outline" onClick={() => window.history.back()}>
                Go Back
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
