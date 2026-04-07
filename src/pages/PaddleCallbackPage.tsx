import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function PaddleCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  const txnId = params.get('transaction_id') || params.get('_ptxn');

  useEffect(() => {
    // Paddle redirects back after checkout — if we got here, checkout was completed or cancelled
    if (txnId) {
      setStatus('success');
    } else {
      setStatus('error');
    }
  }, [txnId]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="bg-card border-border/50 max-w-md w-full">
        <CardContent className="pt-8 pb-8 text-center space-y-4">
          {status === 'loading' && (
            <>
              <Loader2 className="h-12 w-12 text-primary mx-auto animate-spin" />
              <h2 className="text-xl font-bold text-foreground">Processing Payment...</h2>
              <p className="text-muted-foreground">Please wait while we verify your payment.</p>
            </>
          )}
          {status === 'success' && (
            <>
              <CheckCircle className="h-12 w-12 text-primary mx-auto" />
              <h2 className="text-xl font-bold text-foreground">Payment Submitted!</h2>
              <p className="text-muted-foreground">
                Your payment via Paddle is being processed. It will be verified automatically.
              </p>
              {txnId && <p className="text-xs text-muted-foreground font-mono">Transaction: {txnId}</p>}
              <Button onClick={() => navigate('/')} className="mt-4">Go to Home</Button>
            </>
          )}
          {status === 'error' && (
            <>
              <XCircle className="h-12 w-12 text-destructive mx-auto" />
              <h2 className="text-xl font-bold text-foreground">Payment Cancelled</h2>
              <p className="text-muted-foreground">The payment was cancelled or failed. Please try again.</p>
              <Button onClick={() => navigate(-1)} variant="outline" className="mt-4">Go Back</Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
