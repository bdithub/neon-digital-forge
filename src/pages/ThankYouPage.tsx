import { useSearchParams, Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Search, Home } from 'lucide-react';

export default function ThankYouPage() {
  const [params] = useSearchParams();
  const trackingId = params.get('tracking') || '';

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="bg-card border-border/50 max-w-md w-full text-center">
        <CardContent className="pt-8 pb-8 space-y-6">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto">
            <CheckCircle className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Payment Submitted!</h1>
          <p className="text-muted-foreground">Your payment has been submitted successfully. Our team will verify it shortly.</p>

          {trackingId && (
            <div className="bg-secondary/50 rounded-lg p-4 border border-border/50">
              <p className="text-sm text-muted-foreground">Your Tracking ID</p>
              <p className="text-2xl font-bold text-primary font-mono">{trackingId}</p>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <Link to={`/track`}>
              <Button className="w-full neon-glow"><Search className="mr-2 h-4 w-4" /> Track Project</Button>
            </Link>
            <Link to="/client/dashboard">
              <Button variant="outline" className="w-full"><Home className="mr-2 h-4 w-4" /> Back to Dashboard</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
