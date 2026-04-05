import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, Lock, Upload, CheckCircle } from 'lucide-react';

interface CustomField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'file' | 'textarea';
  required: boolean;
}

interface PaymentMethod {
  id: string;
  name: string;
  account_number: string;
  instructions: string;
  method_type: string;
  custom_fields: CustomField[];
  is_active: boolean;
}

export default function PublicPaymentPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [invoice, setInvoice] = useState<any>(null);
  const [project, setProject] = useState<any>(null);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [fileUploads, setFileUploads] = useState<Record<string, File>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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

      const { data: m } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('is_active', true);
      if (m) setMethods(m as any);
      setLoading(false);
    };
    load();
  }, [token]);

  const getDueAmount = () => {
    if (!invoice) return 0;
    const total = Number(invoice.total_amount);
    const paid = Number(invoice.paid_amount);
    const firstPayment = Number(invoice.first_payment_amount);

    if (invoice.payment_type === 'full') return total - paid;

    // Partial payment logic
    if (paid === 0) return firstPayment > 0 ? firstPayment : total;
    if (paid < total && project?.progress >= 100) return total - paid;
    return 0; // locked until 100%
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

    // Upload any file fields
    const submittedData = { ...formData };
    for (const [fieldName, file] of Object.entries(fileUploads)) {
      const fileName = `${invoice.id}/${Date.now()}_${file.name}`;
      const { data: uploadData } = await supabase.storage
        .from('payment-screenshots')
        .upload(fileName, file);
      if (uploadData) {
        const { data: urlData } = supabase.storage
          .from('payment-screenshots')
          .getPublicUrl(fileName);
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
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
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

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-primary">Websiy Agency</h1>
          <p className="text-muted-foreground">Secure Payment Portal</p>
        </div>

        {/* Project Info */}
        <Card className="bg-card border-border/50">
          <CardHeader>
            <CardTitle className="text-foreground">{project?.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {project?.tracking_id && (
              <p className="text-sm text-primary font-mono">{project.tracking_id}</p>
            )}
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

        {/* Payment Status */}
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

        {/* Payment Form */}
        {invoice.status !== 'paid' && !locked && dueAmount > 0 && (
          <>
            {/* Method Selection */}
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-foreground">Select Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {methods.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => { setSelectedMethod(m); setFormData({}); setFileUploads({}); }}
                      className={`p-4 rounded-lg border text-left transition-all ${
                        selectedMethod?.id === m.id
                          ? 'border-primary bg-primary/10'
                          : 'border-border/50 bg-secondary/30 hover:border-border'
                      }`}
                    >
                      <p className="text-foreground font-medium capitalize">{m.name}</p>
                      <p className="text-sm text-primary font-mono">{m.account_number}</p>
                      {m.method_type === 'merchant' && (
                        <span className="text-xs text-muted-foreground mt-1 inline-block">⚡ Auto Payment</span>
                      )}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Instructions & Form */}
            {selectedMethod && (
              <Card className="bg-card border-border/50">
                <CardHeader>
                  <CardTitle className="text-foreground capitalize">Pay via {selectedMethod.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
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

                  {/* Merchant placeholder */}
                  {selectedMethod.method_type === 'merchant' && selectedMethod.name.toLowerCase() === 'bkash' ? (
                    <div className="text-center py-6">
                      <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                      <p className="text-foreground font-medium">bKash Merchant Payment</p>
                      <p className="text-sm text-muted-foreground">Coming soon — please use manual payment for now</p>
                    </div>
                  ) : (
                    <>
                      {/* Dynamic Fields */}
                      {(selectedMethod.custom_fields as CustomField[])?.length > 0 ? (
                        (selectedMethod.custom_fields as CustomField[]).map((field) => (
                          <div key={field.name} className="space-y-1">
                            <Label className="text-foreground">{field.label}{field.required && ' *'}</Label>
                            {field.type === 'file' ? (
                              <Input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    setFileUploads({ ...fileUploads, [field.name]: e.target.files[0] });
                                  }
                                }}
                                className="bg-secondary border-border"
                              />
                            ) : field.type === 'textarea' ? (
                              <Textarea
                                placeholder={field.label}
                                value={formData[field.name] || ''}
                                onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                                className="bg-secondary border-border"
                              />
                            ) : (
                              <Input
                                type={field.type}
                                placeholder={field.label}
                                value={formData[field.name] || ''}
                                onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                                className="bg-secondary border-border"
                              />
                            )}
                          </div>
                        ))
                      ) : (
                        // Fallback fields if no custom fields defined
                        <>
                          <div className="space-y-1">
                            <Label className="text-foreground">Transaction ID</Label>
                            <Input
                              placeholder="Enter transaction ID"
                              value={formData.trx_id || ''}
                              onChange={(e) => setFormData({ ...formData, trx_id: e.target.value })}
                              className="bg-secondary border-border"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-foreground">Payment Screenshot</Label>
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  setFileUploads({ ...fileUploads, screenshot: e.target.files[0] });
                                }
                              }}
                              className="bg-secondary border-border"
                            />
                          </div>
                        </>
                      )}

                      <Button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="w-full neon-glow"
                        size="lg"
                      >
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
