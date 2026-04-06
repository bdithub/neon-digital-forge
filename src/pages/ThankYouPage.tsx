import { useSearchParams, Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Search, Home, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function ThankYouPage() {
  const [params] = useSearchParams();
  const trackingId = params.get('tracking') || '';
  const paid = params.get('paid') || '';
  const remaining = params.get('remaining') || '';
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="bg-card border-border/50 max-w-md w-full text-center">
        <CardContent className="pt-8 pb-8 space-y-6">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto">
            <CheckCircle className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Payment Submitted!</h1>
          <p className="text-muted-foreground">Your payment has been submitted successfully. Our team will verify it shortly.</p>

          {paid && (
            <div className="bg-secondary/50 rounded-lg p-4 border border-border/50 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground text-sm">Amount Paid</span>
                <span className="text-foreground font-bold">৳{Number(paid).toLocaleString()}</span>
              </div>
              {remaining && Number(remaining) > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-sm">Remaining Balance</span>
                  <span className="text-primary font-bold">৳{Number(remaining).toLocaleString()}</span>
                </div>
              )}
            </div>
          )}

          {trackingId && (
            <div className="bg-secondary/50 rounded-lg p-4 border border-border/50">
              <p className="text-sm text-muted-foreground">Your Tracking ID</p>
              <p className="text-2xl font-bold text-primary font-mono">{trackingId}</p>
            </div>
          )}

          <div className="flex flex-col gap-3">
            {user && (
              <Link to="/client/dashboard">
                <Button className="w-full neon-glow"><LayoutDashboard className="mr-2 h-4 w-4" /> Go to Dashboard</Button>
              </Link>
            )}
            <Link to="/track">
              <Button variant={user ? "outline" : "default"} className={user ? "w-full" : "w-full neon-glow"}><Search className="mr-2 h-4 w-4" /> Track Project</Button>
            </Link>
            <Link to="/">
              <Button variant="outline" className="w-full"><Home className="mr-2 h-4 w-4" /> Back to Home</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}