import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { CreditCard, Lock, Upload, CheckCircle, Copy, Smartphone, Building2, Zap, Check, Globe } from 'lucide-react';

interface CustomField { name: string; label: string; type: 'text' | 'number' | 'file' | 'textarea'; required: boolean; }
interface PaymentMethod {
  id: string; name: string; account_number: string; instructions: string; method_type: string;
  custom_fields: CustomField[]; is_active: boolean; category: string; account_type: string;
  logo_url: string; bank_details: Record<string, string>;
}

export default function PublicPaymentPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<any>(null);
  const [project, setProject] = useState<any>(null);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [merchantEnabled, setMerchantEnabled] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [fileUploads, setFileUploads] = useState<Record<string, File>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [bkashStatus, setBkashStatus] = useState<{ enabled: boolean; configured: boolean } | null>(null);
  const [bkashLoading, setBkashLoading] = useState(false);
  const [paddleStatus, setPaddleStatus] = useState<{ enabled: boolean; configured: boolean } | null>(null);
  const [paddleLoading, setPaddleLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    const load = async () => {
      const { data: inv } = await supabase
        .from('invoices')
        .select('*, projects(title, tracking_id, progress, status, description)')
        .eq('payment_token', token)
        .single();

      if (!inv) { setLoading(false); return; }
      setInvoice(inv);
      setProject((inv as any).projects);

      const { data: m } = await supabase.from('payment_methods').select('*').eq('is_active', true);
      if (m) {
        setMethods(m as any);
        const firstMerchant = (m as any[]).find((pm: any) => pm.category === 'merchant');
        if (firstMerchant) setSelectedMethod(firstMerchant);
      }

      // Check bKash API status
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

      // Check Paddle status
      try {
        const projectId2 = import.meta.env.VITE_SUPABASE_PROJECT_ID;
        const res2 = await fetch(`https://${projectId2}.supabase.co/functions/v1/paddle-payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'status' }),
        });
        const statusData2 = await res2.json();
        if (statusData2.enabled !== undefined) setPaddleStatus(statusData2);
      } catch { /* Paddle not available */ }

      setLoading(false);
    };
    load();
  }, [token]);

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      toast.success('Copied!');
      setTimeout(() => setCopiedField(null), 2000);
    } catch { toast.error('Failed to copy'); }
  };

  const getDueAmount = () => {
    if (!invoice) return 0;
    const total = Number(invoice.total_amount);
    const paid = Number(invoice.paid_amount);
    const firstPayment = Number(invoice.first_payment_amount);
    if (invoice.payment_type === 'full') return total - paid;
    if (paid === 0) return firstPayment > 0 ? firstPayment : total;
    if (paid < total && project?.progress >= 100) return total - paid;
    return 0;
  };

  const isSecondPaymentLocked = () => {
    if (!invoice || invoice.payment_type !== 'partial') return false;
    const paid = Number(invoice.paid_amount);
    return paid > 0 && paid < Number(invoice.total_amount) && (project?.progress || 0) < 100;
  };

  const handleSubmit = async () => {
    if (!invoice || !selectedMethod) return;
    setSubmitting(true);
    const dueAmount = getDueAmount();
    let screenshotUrl = '';

    const submittedData = { ...formData };
    for (const [fieldName, file] of Object.entries(fileUploads)) {
      const fileName = `${invoice.id}/${Date.now()}_${file.name}`;
      const { data: uploadData } = await supabase.storage.from('payment-screenshots').upload(fileName, file);
      if (uploadData) {
        const { data: urlData } = supabase.storage.from('payment-screenshots').getPublicUrl(fileName);
        submittedData[fieldName] = urlData.publicUrl;
        if (fieldName === 'screenshot') screenshotUrl = urlData.publicUrl;
      }
    }

    const { error } = await supabase.from('invoice_payments').insert({
      invoice_id: invoice.id,
      amount: dueAmount,
      payment_method: selectedMethod.name,
      payment_number: submittedData.trx_id || submittedData.transaction_id || '',
      screenshot_url: screenshotUrl,
      submitted_data: submittedData,
    });

    if (error) {
      toast.error(error.message);
      setSubmitting(false);
      return;
    }

    const remaining = Number(invoice.total_amount) - Number(invoice.paid_amount) - dueAmount;
    navigate(`/thank-you?tracking=${project?.tracking_id || ''}&paid=${dueAmount}&remaining=${Math.max(0, remaining)}`);
  };

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <p className="text-muted-foreground">Loading payment details...</p>
    </div>
  );

  if (!invoice) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Card className="bg-card border-border/50 max-w-md w-full text-center">
        <CardContent className="pt-8 pb-8">
          <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-xl font-bold text-foreground">Invalid Payment Link</h1>
          <p className="text-muted-foreground mt-2">This payment link is invalid or has expired.</p>
        </CardContent>
      </Card>
    </div>
  );

  const dueAmount = getDueAmount();
  const locked = isSecondPaymentLocked();

  const mobileMethods = methods.filter(m => m.category === 'mobile_banking');
  const bankMethods = methods.filter(m => m.category === 'bank');
  const merchantMethods = methods.filter(m => m.category === 'merchant');
  const internationalMethods = methods.filter(m => m.category === 'international');

  const CopyBtn = ({ text, field }: { text: string; field: string }) => (
    <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => copyToClipboard(text, field)}>
      {copiedField === field ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  );

  const MethodButton = ({ m, isMerchant }: { m: PaymentMethod; isMerchant?: boolean }) => (
    <button
      onClick={() => { setSelectedMethod(m); setFormData({}); setFileUploads({}); }}
      className={`p-4 rounded-lg border text-left transition-all flex items-center gap-3 relative ${
        selectedMethod?.id === m.id
          ? 'border-primary bg-primary/10 neon-glow'
          : isMerchant
            ? 'border-primary/30 bg-secondary/30 hover:border-primary/60 hover:neon-glow'
            : 'border-border/50 bg-secondary/30 hover:border-border'
      }`}
    >
      {isMerchant && (
        <span className="absolute -top-2 right-3 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full">
          Recommended
        </span>
      )}
      {m.logo_url ? (
        <img src={m.logo_url} alt={m.name} className="h-10 w-10 rounded-lg object-contain bg-secondary p-1" />
      ) : (
        <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
          {m.category === 'mobile_banking' ? <Smartphone className="h-5 w-5 text-muted-foreground" /> :
           m.category === 'bank' ? <Building2 className="h-5 w-5 text-muted-foreground" /> :
           m.category === 'international' ? <Globe className="h-5 w-5 text-blue-500" /> :
           <Zap className="h-5 w-5 text-primary" />}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-foreground font-medium">{m.name}</p>
        {isMerchant ? (
          <p className="text-xs text-primary font-medium">⚡ Instant Payment</p>
        ) : (
          <div className="flex items-center gap-1">
            <p className="text-sm text-primary font-mono truncate">{m.account_number}</p>
          </div>
        )}
      </div>
    </button>
  );

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-primary">Websiy Agency</h1>
          <p className="text-muted-foreground">Secure Payment Portal</p>
        </div>

        {/* Project Info */}
        <Card className="bg-card border-border/50">
          <CardHeader><CardTitle className="text-foreground">{project?.title}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {project?.tracking_id && <p className="text-sm text-primary font-mono">{project.tracking_id}</p>}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground uppercase">Total Amount</p>
                <p className="text-foreground font-bold text-lg">৳{Number(invoice.total_amount).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Paid Amount</p>
                <p className="text-foreground font-bold text-lg">৳{Number(invoice.paid_amount).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Due Amount</p>
                <p className="text-primary font-bold text-lg">৳{dueAmount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Payment Type</p>
                <p className="text-foreground capitalize">{invoice.payment_type}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {invoice.status === 'paid' && (
          <Card className="bg-card border-primary/50">
            <CardContent className="pt-6 text-center">
              <CheckCircle className="h-12 w-12 text-primary mx-auto mb-2" />
              <h2 className="text-xl font-bold text-foreground">Fully Paid</h2>
              <p className="text-muted-foreground">This invoice has been fully paid. Thank you!</p>
            </CardContent>
          </Card>
        )}

        {locked && (
          <Card className="bg-card border-border/50">
            <CardContent className="pt-6 text-center">
              <Lock className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
              <h2 className="text-lg font-bold text-foreground">Second Payment Locked</h2>
              <p className="text-muted-foreground">The remaining payment will be unlocked when the project reaches 100% completion.</p>
              <p className="text-sm text-muted-foreground mt-1">Current progress: {project?.progress || 0}%</p>
            </CardContent>
          </Card>
        )}

        {invoice.status !== 'paid' && !locked && dueAmount > 0 && (
          <>
            {/* Method Selection */}
            <Card className="bg-card border-border/50">
              <CardHeader><CardTitle className="text-foreground">Select Payment Method</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                {/* Merchant Methods */}
                {merchantMethods.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Zap className="h-3.5 w-3.5 text-primary" /> Merchant Payment (Recommended)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {merchantMethods.map((m) => <MethodButton key={m.id} m={m} isMerchant />)}
                    </div>
                  </div>
                )}

                {/* Mobile Banking */}
                {mobileMethods.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Smartphone className="h-3.5 w-3.5" /> Mobile Banking
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {mobileMethods.map((m) => <MethodButton key={m.id} m={m} />)}
                    </div>
                  </div>
                )}

                {/* Bank Transfer */}
                {bankMethods.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5" /> Bank Transfer
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {bankMethods.map((m) => <MethodButton key={m.id} m={m} />)}
                    </div>
                  </div>
                )}

                {/* International Payment */}
                {internationalMethods.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5 text-blue-500" /> International Payment
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {internationalMethods.map((m) => <MethodButton key={m.id} m={m} isMerchant />)}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Selected Method Details & Form */}
            {selectedMethod && (
              <Card className="bg-card border-border/50">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    {selectedMethod.logo_url ? (
                      <img src={selectedMethod.logo_url} alt="" className="h-10 w-10 rounded-lg object-contain bg-secondary p-1" />
                    ) : null}
                    <CardTitle className="text-foreground">Pay via {selectedMethod.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Payment details with copy */}
                  <div className="bg-secondary/50 rounded-lg p-4 border border-border/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Account Number</p>
                        <p className="text-foreground font-mono">{selectedMethod.account_number}</p>
                      </div>
                      <CopyBtn text={selectedMethod.account_number} field={`acc-${selectedMethod.id}`} />
                    </div>

                    {selectedMethod.category === 'bank' && selectedMethod.bank_details && (
                      <>
                        {selectedMethod.bank_details.bank_name && (
                          <div className="flex items-center justify-between">
                            <div><p className="text-xs text-muted-foreground">Bank</p><p className="text-foreground text-sm">{selectedMethod.bank_details.bank_name}</p></div>
                            <CopyBtn text={selectedMethod.bank_details.bank_name} field={`bank-${selectedMethod.id}`} />
                          </div>
                        )}
                        {selectedMethod.bank_details.account_name && (
                          <div className="flex items-center justify-between">
                            <div><p className="text-xs text-muted-foreground">Account Name</p><p className="text-foreground text-sm">{selectedMethod.bank_details.account_name}</p></div>
                            <CopyBtn text={selectedMethod.bank_details.account_name} field={`accname-${selectedMethod.id}`} />
                          </div>
                        )}
                        {selectedMethod.bank_details.branch_name && (
                          <div><p className="text-xs text-muted-foreground">Branch</p><p className="text-foreground text-sm">{selectedMethod.bank_details.branch_name}</p></div>
                        )}
                        {selectedMethod.bank_details.routing_number && (
                          <div className="flex items-center justify-between">
                            <div><p className="text-xs text-muted-foreground">Routing Number</p><p className="text-foreground text-sm">{selectedMethod.bank_details.routing_number}</p></div>
                            <CopyBtn text={selectedMethod.bank_details.routing_number} field={`route-${selectedMethod.id}`} />
                          </div>
                        )}
                        {selectedMethod.bank_details.swift_code && (
                          <div className="flex items-center justify-between">
                            <div><p className="text-xs text-muted-foreground">Swift Code</p><p className="text-foreground text-sm">{selectedMethod.bank_details.swift_code}</p></div>
                            <CopyBtn text={selectedMethod.bank_details.swift_code} field={`swift-${selectedMethod.id}`} />
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Instructions */}
                  {selectedMethod.instructions && (
                    <div className="bg-secondary/50 rounded-lg p-4 border border-border/30">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">How to Pay</p>
                      <p className="text-foreground text-sm whitespace-pre-line">{selectedMethod.instructions}</p>
                    </div>
                  )}

                  <div className="bg-secondary/50 rounded-lg p-3 border border-border/30">
                    <p className="text-sm text-muted-foreground">Amount to Pay</p>
                    <p className="text-2xl font-bold text-primary">৳{dueAmount.toLocaleString()}</p>
                  </div>

                  {/* Merchant / International payment */}
                  {selectedMethod.method_type === 'merchant' || selectedMethod.category === 'merchant' || selectedMethod.category === 'international' ? (
                    <div className="text-center py-6">
                      {selectedMethod.category === 'international' ? (
                        <>
                          <Globe className="h-12 w-12 text-blue-500 mx-auto mb-2" />
                          <p className="text-foreground font-medium text-lg">Pay with {selectedMethod.name}</p>
                          {paddleStatus?.configured ? (
                            <>
                              <div className="flex items-center justify-center gap-2 mb-4">
                                <span className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
                                <p className="text-sm text-green-400 font-medium">Connected</p>
                              </div>
                              <p className="text-sm text-muted-foreground mb-4">Secure international payment via Paddle</p>
                              <Button
                                size="lg"
                                className="neon-glow"
                                disabled={paddleLoading}
                                onClick={async () => {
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
                                      }),
                                    });
                                    const data = await res.json();
                                    if (data.checkout_url) {
                                      window.location.href = data.checkout_url;
                                    } else {
                                      toast.error(data.error || 'Failed to initiate Paddle payment');
                                      setPaddleLoading(false);
                                    }
                                  } catch (err: any) {
                                    toast.error(err.message || 'Error initiating payment');
                                    setPaddleLoading(false);
                                  }
                                }}
                              >
                                <Globe className="mr-2 h-4 w-4" />
                                {paddleLoading ? 'Redirecting to Paddle...' : `Pay Now — $${dueAmount.toLocaleString()} USD`}
                              </Button>
                            </>
                          ) : (
                            <>
                              <div className="flex items-center justify-center gap-2 mb-4">
                                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                                <p className="text-sm text-red-400 font-medium">Not Connected</p>
                              </div>
                              <p className="text-sm text-muted-foreground mb-4">International payments coming soon</p>
                              <Button size="lg" className="neon-glow" disabled>
                                <Globe className="mr-2 h-4 w-4" /> Pay Now — ${dueAmount.toLocaleString()} USD
                              </Button>
                            </>
                          )}
                        </>
                      ) : (
                        <>
                          <Zap className="h-12 w-12 text-primary mx-auto mb-2" />
                          <p className="text-foreground font-medium text-lg">Pay with {selectedMethod.name}</p>
                          {bkashStatus?.configured ? (
                            <>
                              <div className="flex items-center justify-center gap-2 mb-4">
                                <span className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
                                <p className="text-sm text-green-400 font-medium">Connected</p>
                              </div>
                              <p className="text-sm text-muted-foreground mb-4">Instant & Secure Payment via bKash</p>
                              <Button
                                size="lg"
                                className="neon-glow"
                                disabled={bkashLoading}
                                onClick={async () => {
                                  setBkashLoading(true);
                                  try {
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
                                      }),
                                    });
                                    const data = await res.json();
                                    if (data.bkashURL) {
                                      window.location.href = data.bkashURL;
                                    } else {
                                      toast.error(data.error || 'Failed to initiate bKash payment');
                                      setBkashLoading(false);
                                    }
                                  } catch (err: any) {
                                    toast.error(err.message || 'Error initiating payment');
                                    setBkashLoading(false);
                                  }
                                }}
                              >
                                <Zap className="mr-2 h-4 w-4" />
                                {bkashLoading ? 'Redirecting to bKash...' : `Pay Now — ৳${dueAmount.toLocaleString()}`}
                              </Button>
                            </>
                          ) : (
                            <>
                              <div className="flex items-center justify-center gap-2 mb-4">
                                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                                <p className="text-sm text-red-400 font-medium">Not Connected</p>
                              </div>
                              <p className="text-sm text-muted-foreground mb-4">API integration coming soon</p>
                              <Button size="lg" className="neon-glow" disabled>
                                <Zap className="mr-2 h-4 w-4" /> Pay Now — ৳{dueAmount.toLocaleString()}
                              </Button>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  ) : (
                    <>
                      {(selectedMethod.custom_fields as CustomField[])?.length > 0 ? (
                        (selectedMethod.custom_fields as CustomField[]).map((field) => (
                          <div key={field.name} className="space-y-1">
                            <Label className="text-foreground">{field.label}{field.required && ' *'}</Label>
                            {field.type === 'file' ? (
                              <Input type="file" accept="image/*"
                                onChange={(e) => { if (e.target.files?.[0]) setFileUploads({ ...fileUploads, [field.name]: e.target.files[0] }); }}
                                className="bg-secondary border-border" />
                            ) : field.type === 'textarea' ? (
                              <Textarea placeholder={field.label} value={formData[field.name] || ''}
                                onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                                className="bg-secondary border-border" />
                            ) : (
                              <Input type={field.type} placeholder={field.label} value={formData[field.name] || ''}
                                onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                                className="bg-secondary border-border" />
                            )}
                          </div>
                        ))
                      ) : (
                        <>
                          <div className="space-y-1">
                            <Label className="text-foreground">Transaction ID</Label>
                            <Input placeholder="Enter transaction ID" value={formData.trx_id || ''}
                              onChange={(e) => setFormData({ ...formData, trx_id: e.target.value })}
                              className="bg-secondary border-border" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-foreground">Payment Screenshot</Label>
                            <Input type="file" accept="image/*"
                              onChange={(e) => { if (e.target.files?.[0]) setFileUploads({ ...fileUploads, screenshot: e.target.files[0] }); }}
                              className="bg-secondary border-border" />
                          </div>
                        </>
                      )}

                      <Button onClick={handleSubmit} disabled={submitting} className="w-full" size="lg">
                        <Upload className="mr-2 h-4 w-4" />
                        {submitting ? 'Submitting...' : `Submit Payment — ৳${dueAmount.toLocaleString()}`}
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}
