import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Upload, Send, Zap, Globe } from 'lucide-react';
import { toast as sonnerToast } from 'sonner';

interface PaymentMethod { id: string; name: string; account_number: string; instructions: string; category: string; method_type: string; }

export default function PaymentPage() {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [invoice, setInvoice] = useState<any>(null);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [form, setForm] = useState({ amount: '', payment_method: '', payment_number: '' });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [bkashStatus, setBkashStatus] = useState<{ enabled: boolean; configured: boolean } | null>(null);
  const [bkashLoading, setBkashLoading] = useState(false);
  const [hasPendingPayment, setHasPendingPayment] = useState(false);
  const [paddleStatus, setPaddleStatus] = useState<{ enabled: boolean; configured: boolean } | null>(null);
  const [paddleLoading, setPaddleLoading] = useState(false);

  useEffect(() => {
    if (!invoiceId) return;
    supabase.from('invoices').select('*, projects(title, tracking_id, id)').eq('id', invoiceId).single().then(({ data }) => setInvoice(data));
    supabase.from('payment_methods').select('*').eq('is_active', true).then(({ data }) => { if (data) setMethods(data as PaymentMethod[]); });
    // Check for existing pending payments
    supabase.from('invoice_payments').select('id').eq('invoice_id', invoiceId).eq('status', 'pending').then(({ data: pp }) => {
      if (pp && pp.length > 0) setHasPendingPayment(true);
    });

    // Check bKash status
    const checkBkash = async () => {
      try {
        const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
        const res = await fetch(`https://${projectId}.supabase.co/functions/v1/bkash-payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'status' }),
        });
        const statusData = await res.json();
        if (statusData.enabled !== undefined) setBkashStatus(statusData);
      } catch { /* bKash not available */ }
    };
    checkBkash();

    // Check Paddle status
    const checkPaddle = async () => {
      try {
        const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
        const res = await fetch(`https://${projectId}.supabase.co/functions/v1/paddle-payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'status' }),
        });
        const statusData = await res.json();
        if (statusData.enabled !== undefined) setPaddleStatus(statusData);
      } catch { /* Paddle not available */ }
    };
    checkPaddle();
  }, [invoiceId]);

  const handleBkashPay = async () => {
    if (!invoice) return;
    setBkashLoading(true);
    try {
      const dueAmount = Number(invoice.total_amount) - Number(invoice.paid_amount);
      const callbackUrl = `${window.location.origin}/bkash-callback`;
      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      const res = await fetch(`https://${projectId}.supabase.co/functions/v1/bkash-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          invoice_id: invoice.id,
          amount: dueAmount,
          callback_url: callbackUrl,
          user_id: user?.id || null,
        }),
      });
      const data = await res.json();
      if (data.bkashURL) {
        window.location.href = data.bkashURL;
      } else {
        sonnerToast.error(data.error || 'Failed to initiate bKash payment');
        setBkashLoading(false);
      }
    } catch (err: any) {
      sonnerToast.error(err.message || 'Error initiating payment');
      setBkashLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.amount || !form.payment_method) {
      toast({ title: 'Please fill all fields', variant: 'destructive' });
      return;
    }
    setLoading(true);

    let screenshotUrl = '';
    if (file) {
      const ext = file.name.split('.').pop();
      const path = `${invoiceId}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from('payment-screenshots').upload(path, file);
      if (!uploadErr) {
        const { data: urlData } = supabase.storage.from('payment-screenshots').getPublicUrl(path);
        screenshotUrl = urlData.publicUrl;
      }
    }

    const { error } = await supabase.from('invoice_payments').insert({
      invoice_id: invoiceId,
      amount: parseFloat(form.amount),
      payment_method: form.payment_method,
      payment_number: form.payment_number,
      screenshot_url: screenshotUrl,
    });

    setLoading(false);
    if (error) {
    toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    sonnerToast.success('Payment submitted! Awaiting admin approval.');
    const projectId = (invoice as any)?.projects?.id || (invoice as any)?.project_id;
    if (projectId) {
      navigate(`/client/projects/${projectId}`);
    } else {
      navigate(`/thank-you?tracking=${invoice?.projects?.tracking_id || ''}`);
    }
  };

  if (!invoice) return <div className="text-muted-foreground p-6">Loading...</div>;

  if (hasPendingPayment) {
    return (
      <div className="space-y-6 max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-foreground">Make Payment</h1>
        <Card className="bg-card border-yellow-500/30">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto">
              <Upload className="h-8 w-8 text-yellow-400" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Payment Pending Approval</h2>
            <p className="text-muted-foreground">You already have a payment under review. Please wait for admin approval before making another payment.</p>
            <Button variant="outline" onClick={() => window.history.back()}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const dueAmount = Number(invoice.total_amount) - Number(invoice.paid_amount);
  const selectedMethod = methods.find((m) => m.name === form.payment_method);
  const hasMerchantBkash = methods.some(m => m.category === 'merchant') && bkashStatus?.configured;
  const hasPaddle = methods.some(m => m.category === 'international') && paddleStatus?.configured;
  const manualMethods = methods.filter(m => m.category !== 'merchant' && m.category !== 'international');

  const handlePaddlePay = async () => {
    if (!invoice) return;
    setPaddleLoading(true);
    try {
      const callbackUrl = `${window.location.origin}/paddle-callback`;
      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      const res = await fetch(`https://${projectId}.supabase.co/functions/v1/paddle-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          invoice_id: invoice.id,
          amount: dueAmount,
          callback_url: callbackUrl,
          user_id: user?.id || null,
        }),
      });
      const data = await res.json();
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      } else {
        sonnerToast.error(data.error || 'Failed to initiate Paddle payment');
        setPaddleLoading(false);
      }
    } catch (err: any) {
      sonnerToast.error(err.message || 'Error initiating payment');
      setPaddleLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-foreground">Make Payment</h1>
      <p className="text-muted-foreground">Project: <span className="text-primary">{invoice.projects?.title}</span></p>
      <p className="text-foreground">Amount Due: <span className="text-2xl font-bold text-primary">৳{dueAmount.toLocaleString()}</span></p>

      {/* bKash Merchant Payment */}
      {hasMerchantBkash && dueAmount > 0 && (
        <Card className="bg-card border-primary/30">
          <CardContent className="pt-6 text-center space-y-4">
            <Zap className="h-12 w-12 text-primary mx-auto" />
            <div>
              <p className="text-foreground font-medium text-lg">Pay with bKash</p>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
                <p className="text-sm text-green-400 font-medium">Connected</p>
              </div>
              <p className="text-sm text-muted-foreground mt-2">Instant & Secure Payment via bKash Merchant</p>
            </div>
            <Button size="lg" className="neon-glow" disabled={bkashLoading} onClick={handleBkashPay}>
              <Zap className="mr-2 h-4 w-4" />
              {bkashLoading ? 'Redirecting to bKash...' : `Pay Now — ৳${dueAmount.toLocaleString()}`}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Paddle International Payment */}
      {hasPaddle && dueAmount > 0 && (
        <Card className="bg-card border-blue-500/30">
          <CardContent className="pt-6 text-center space-y-4">
            <Globe className="h-12 w-12 text-blue-500 mx-auto" />
            <div>
              <p className="text-foreground font-medium text-lg">Pay with Card / Global Payment</p>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
                <p className="text-sm text-green-400 font-medium">Connected</p>
              </div>
              <p className="text-sm text-muted-foreground mt-2">Secure international payment via Paddle</p>
            </div>
            <Button size="lg" className="neon-glow" disabled={paddleLoading} onClick={handlePaddlePay}>
              <Globe className="mr-2 h-4 w-4" />
              {paddleLoading ? 'Redirecting to Paddle...' : `Pay Now — $${dueAmount.toLocaleString()} USD`}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Manual Payment */}
      <Card className="bg-card border-border/50">
        <CardHeader><CardTitle className="text-foreground">Manual Payment</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Select value={form.payment_method} onValueChange={(v) => setForm({ ...form, payment_method: v })}>
            <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select Payment Method" /></SelectTrigger>
            <SelectContent>
              {manualMethods.map((m) => <SelectItem key={m.id} value={m.name} className="capitalize">{m.name}</SelectItem>)}
            </SelectContent>
          </Select>

          {selectedMethod && (
            <div className="bg-secondary/50 rounded-lg p-4 border border-border/50">
              <p className="text-sm text-muted-foreground">Send payment to:</p>
              <p className="text-primary font-mono text-lg">{selectedMethod.account_number}</p>
              {selectedMethod.instructions && <p className="text-sm text-muted-foreground mt-2">{selectedMethod.instructions}</p>}
            </div>
          )}

          <Input
            type="number" placeholder="Amount (৳)" value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="bg-secondary border-border"
          />
          <Input
            placeholder="Your payment number / TrxID" value={form.payment_number}
            onChange={(e) => setForm({ ...form, payment_number: e.target.value })}
            className="bg-secondary border-border"
          />

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Payment Screenshot (optional)</label>
            <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="bg-secondary border-border" />
          </div>

          <Button onClick={handleSubmit} className="w-full neon-glow" disabled={loading}>
            {loading ? 'Submitting...' : <><Send className="mr-2 h-4 w-4" /> Submit Payment</>}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
