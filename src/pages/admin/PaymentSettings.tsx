import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Smartphone, Building2, Zap, Save, Upload, X, Globe } from 'lucide-react';

interface CustomField { name: string; label: string; type: 'text' | 'number' | 'file' | 'textarea'; required: boolean; }
interface PaymentMethod {
  id: string; name: string; account_number: string; instructions: string; is_active: boolean;
  method_type: string; custom_fields: CustomField[]; category: string; account_type: string;
  logo_url: string; bank_details: Record<string, string>;
}
interface MerchantConfig {
  id: string; provider: string; app_key: string; app_secret: string;
  username: string; password: string; base_url: string; is_live: boolean; is_enabled: boolean;
}

export default function PaymentSettings() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [merchantConfigs, setMerchantConfigs] = useState<MerchantConfig[]>([]);
  const [methodDialog, setMethodDialog] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [dialogCategory, setDialogCategory] = useState<'mobile_banking' | 'bank'>('mobile_banking');
  const [methodForm, setMethodForm] = useState({
    name: '', account_number: '', instructions: '', account_type: 'personal',
    custom_fields: [] as CustomField[], bank_details: {} as Record<string, string>,
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bkashConfig, setBkashConfig] = useState<MerchantConfig>({
    id: '', provider: 'bkash', app_key: '', app_secret: '', username: '', password: '',
    base_url: 'https://tokenized.sandbox.bka.sh/v1.2.0-beta', is_live: false, is_enabled: false,
  });
  const [savingMerchant, setSavingMerchant] = useState(false);
  const [merchantConfigOpen, setMerchantConfigOpen] = useState(false);
  const [merchantLogoFile, setMerchantLogoFile] = useState<File | null>(null);
  const [merchantLogoPreview, setMerchantLogoPreview] = useState<string>('');

  // Paddle state
  const [paddleConfig, setPaddleConfig] = useState<MerchantConfig>({
    id: '', provider: 'paddle', app_key: '', app_secret: '', username: '', password: '',
    base_url: 'https://sandbox-api.paddle.com', is_live: false, is_enabled: false,
  });
  const [savingPaddle, setSavingPaddle] = useState(false);
  const [paddleConfigOpen, setPaddleConfigOpen] = useState(false);
  const [paddleLogoFile, setPaddleLogoFile] = useState<File | null>(null);
  const [paddleLogoPreview, setPaddleLogoPreview] = useState<string>('');

  const fetchData = async () => {
    const [{ data: m }, { data: mc }] = await Promise.all([
      supabase.from('payment_methods').select('*').order('created_at'),
      supabase.from('merchant_config').select('*'),
    ]);
    if (m) setMethods(m as any);
      if (mc) {
      setMerchantConfigs(mc as any);
      const bk = (mc as any[]).find((c: any) => c.provider === 'bkash');
      if (bk) setBkashConfig(bk);
      const pd = (mc as any[]).find((c: any) => c.provider === 'paddle');
      if (pd) setPaddleConfig(pd);
    }
    // Load existing logos from payment_methods
    if (m) {
      const bkashMethod = (m as any[]).find((pm: any) => pm.category === 'merchant' && pm.name === 'bKash');
      if (bkashMethod?.logo_url) setMerchantLogoPreview(bkashMethod.logo_url);
      const paddleMethod = (m as any[]).find((pm: any) => pm.category === 'international' && pm.name === 'Paddle');
      if (paddleMethod?.logo_url) setPaddleLogoPreview(paddleMethod.logo_url);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const mobileMethods = methods.filter(m => m.category === 'mobile_banking');
  const bankMethods = methods.filter(m => m.category === 'bank');

  const openAddMethod = (cat: 'mobile_banking' | 'bank') => {
    setEditingMethod(null);
    setDialogCategory(cat);
    setMethodForm({
      name: '', account_number: '', instructions: '', account_type: 'personal',
      custom_fields: cat === 'mobile_banking'
        ? [
            { name: 'transaction_id', label: 'Transaction ID', type: 'text', required: true },
            { name: 'sender_number', label: 'Sender Number', type: 'text', required: true },
            { name: 'screenshot', label: 'Screenshot', type: 'file', required: false },
          ]
        : [
            { name: 'reference_note', label: 'Reference Note', type: 'text', required: false },
            { name: 'transaction_id', label: 'Transaction ID', type: 'text', required: true },
          ],
      bank_details: {},
    });
    setLogoFile(null);
    setMethodDialog(true);
  };

  const openEditMethod = (m: PaymentMethod) => {
    setEditingMethod(m);
    setDialogCategory(m.category as any);
    setMethodForm({
      name: m.name, account_number: m.account_number, instructions: m.instructions || '',
      account_type: m.account_type || 'personal',
      custom_fields: (m.custom_fields as CustomField[]) || [],
      bank_details: (m.bank_details as Record<string, string>) || {},
    });
    setLogoFile(null);
    setMethodDialog(true);
  };

  const uploadLogo = async (file: File): Promise<string> => {
    const ext = file.name.split('.').pop();
    const path = `logos/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('payment-logos').upload(path, file);
    if (error) throw error;
    const { data } = supabase.storage.from('payment-logos').getPublicUrl(path);
    return data.publicUrl;
  };

  const saveMethod = async () => {
    let logoUrl = editingMethod?.logo_url || '';
    if (logoFile) {
      try { logoUrl = await uploadLogo(logoFile); } catch { toast.error('Failed to upload logo'); return; }
    }

    const payload = {
      name: methodForm.name,
      account_number: methodForm.account_number,
      instructions: methodForm.instructions,
      method_type: 'manual',
      category: dialogCategory,
      account_type: methodForm.account_type,
      logo_url: logoUrl,
      custom_fields: JSON.parse(JSON.stringify(methodForm.custom_fields)),
      bank_details: JSON.parse(JSON.stringify(methodForm.bank_details)),
    };

    if (editingMethod) {
      const { error } = await supabase.from('payment_methods').update(payload).eq('id', editingMethod.id);
      if (error) { toast.error(error.message); return; }
      toast.success('Payment method updated');
    } else {
      const { error } = await supabase.from('payment_methods').insert([payload]);
      if (error) { toast.error(error.message); return; }
      toast.success('Payment method added');
    }
    setMethodDialog(false);
    fetchData();
  };

  const deleteMethod = async (id: string) => {
    await supabase.from('payment_methods').delete().eq('id', id);
    toast.success('Payment method deleted');
    fetchData();
  };

  const toggleMethod = async (id: string, active: boolean) => {
    await supabase.from('payment_methods').update({ is_active: active }).eq('id', id);
    fetchData();
  };

  const addCustomField = () => {
    setMethodForm({
      ...methodForm,
      custom_fields: [...methodForm.custom_fields, { name: '', label: '', type: 'text', required: false }],
    });
  };

  const updateCustomField = (index: number, updates: Partial<CustomField>) => {
    const fields = [...methodForm.custom_fields];
    fields[index] = { ...fields[index], ...updates };
    if (updates.label !== undefined) {
      fields[index].name = updates.label.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    }
    setMethodForm({ ...methodForm, custom_fields: fields });
  };

  const removeCustomField = (index: number) => {
    setMethodForm({ ...methodForm, custom_fields: methodForm.custom_fields.filter((_, i) => i !== index) });
  };

  const saveBkashConfig = async () => {
    setSavingMerchant(true);

    // Upload merchant logo if provided
    let logoUrl = merchantLogoPreview;
    if (merchantLogoFile) {
      try { logoUrl = await uploadLogo(merchantLogoFile); } catch { toast.error('Failed to upload logo'); setSavingMerchant(false); return; }
    }

    const payload = {
      provider: 'bkash',
      app_key: bkashConfig.app_key,
      app_secret: bkashConfig.app_secret,
      username: bkashConfig.username,
      password: bkashConfig.password,
      base_url: bkashConfig.base_url,
      is_live: bkashConfig.is_live,
      is_enabled: bkashConfig.is_enabled,
    };

    if (bkashConfig.id) {
      const { error } = await supabase.from('merchant_config').update(payload).eq('id', bkashConfig.id);
      if (error) { toast.error(error.message); setSavingMerchant(false); return; }
    } else {
      const { error } = await supabase.from('merchant_config').insert([payload]);
      if (error) { toast.error(error.message); setSavingMerchant(false); return; }
    }

    // Sync to payment_methods table so it appears on the public payment page
    const methodPayload = {
      name: 'bKash',
      category: 'merchant',
      method_type: 'merchant',
      is_active: bkashConfig.is_enabled,
      logo_url: logoUrl,
      account_number: '',
      custom_fields: JSON.parse('[]'),
      bank_details: JSON.parse('{}'),
      instructions: 'Pay instantly via bKash merchant gateway',
      account_type: 'merchant',
    };

    // Check if a merchant payment_method row already exists for bKash
    const { data: existing } = await supabase.from('payment_methods').select('id').eq('category', 'merchant').eq('name', 'bKash').maybeSingle();
    if (existing) {
      await supabase.from('payment_methods').update(methodPayload).eq('id', existing.id);
    } else {
      await supabase.from('payment_methods').insert([methodPayload]);
    }

    toast.success('bKash configuration saved');
    setSavingMerchant(false);
    setMerchantLogoFile(null);
    fetchData();
  };

  const renderMethodCard = (m: PaymentMethod) => (
    <Card key={m.id} className="bg-card border-border/50">
      <CardHeader className="flex flex-row items-start justify-between pb-3">
        <div className="flex items-center gap-3">
          {m.logo_url ? (
            <img src={m.logo_url} alt={m.name} className="h-10 w-10 rounded-lg object-contain bg-secondary p-1" />
          ) : (
            <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
              {m.category === 'mobile_banking' ? <Smartphone className="h-5 w-5 text-muted-foreground" /> : <Building2 className="h-5 w-5 text-muted-foreground" />}
            </div>
          )}
          <div>
            <CardTitle className="text-foreground text-base">{m.name}</CardTitle>
            {m.category === 'mobile_banking' && (
              <p className="text-xs text-muted-foreground capitalize">{m.account_type} Account</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Switch checked={m.is_active} onCheckedChange={(v) => toggleMethod(m.id, v)} />
          <Button variant="ghost" size="icon" onClick={() => openEditMethod(m)}><Pencil className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteMethod(m.id)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-primary font-mono text-sm">{m.account_number}</p>
        {m.category === 'bank' && m.bank_details && (
          <div className="text-xs text-muted-foreground space-y-0.5">
            {m.bank_details.bank_name && <p>Bank: {m.bank_details.bank_name}</p>}
            {m.bank_details.branch_name && <p>Branch: {m.bank_details.branch_name}</p>}
            {m.bank_details.routing_number && <p>Routing: {m.bank_details.routing_number}</p>}
          </div>
        )}
        {m.instructions && <p className="text-sm text-muted-foreground line-clamp-2">{m.instructions}</p>}
        <Badge variant={m.is_active ? 'default' : 'secondary'} className="text-xs">
          {m.is_active ? 'Active' : 'Inactive'}
        </Badge>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Payment Settings</h1>

      <Tabs defaultValue="merchant" className="space-y-4">
        <TabsList className="bg-secondary">
          <TabsTrigger value="merchant"><Zap className="mr-2 h-4 w-4" />Merchant Payments</TabsTrigger>
          <TabsTrigger value="international"><Globe className="mr-2 h-4 w-4" />International Payments</TabsTrigger>
          <TabsTrigger value="manual"><Smartphone className="mr-2 h-4 w-4" />Manual Payments</TabsTrigger>
        </TabsList>

        {/* MERCHANT TAB */}
        <TabsContent value="merchant">
          <div className="space-y-4">
            <Card className="bg-card border-border/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-[#E2136E]/10 flex items-center justify-center">
                    <span className="text-lg font-bold" style={{ color: '#E2136E' }}>b</span>
                  </div>
                  <div>
                    <CardTitle className="text-foreground">bKash Merchant</CardTitle>
                    <CardDescription>Accept payments via bKash payment gateway</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={bkashConfig.is_enabled ? 'default' : 'secondary'}>
                    {bkashConfig.id ? (bkashConfig.is_enabled ? 'Connected' : 'Disabled') : 'Not Configured'}
                  </Badge>
                  <Button variant="outline" onClick={() => setMerchantConfigOpen(!merchantConfigOpen)}>
                    {merchantConfigOpen ? 'Close' : 'Configure'}
                  </Button>
                </div>
              </CardHeader>
              {merchantConfigOpen && (
                <CardContent className="space-y-4 border-t border-border/50 pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-foreground">App Key</Label>
                      <Input value={bkashConfig.app_key} onChange={(e) => setBkashConfig({ ...bkashConfig, app_key: e.target.value })} className="bg-secondary border-border" placeholder="Enter App Key" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-foreground">App Secret</Label>
                      <Input type="password" value={bkashConfig.app_secret} onChange={(e) => setBkashConfig({ ...bkashConfig, app_secret: e.target.value })} className="bg-secondary border-border" placeholder="Enter App Secret" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-foreground">Username</Label>
                      <Input value={bkashConfig.username} onChange={(e) => setBkashConfig({ ...bkashConfig, username: e.target.value })} className="bg-secondary border-border" placeholder="Enter Username" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-foreground">Password</Label>
                      <Input type="password" value={bkashConfig.password} onChange={(e) => setBkashConfig({ ...bkashConfig, password: e.target.value })} className="bg-secondary border-border" placeholder="Enter Password" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-foreground">Base URL</Label>
                    <Input value={bkashConfig.base_url} onChange={(e) => setBkashConfig({ ...bkashConfig, base_url: e.target.value })} className="bg-secondary border-border" />
                  </div>
                  {/* Logo Upload */}
                  <div className="space-y-1">
                    <Label className="text-foreground">Merchant Logo / Icon</Label>
                    <div className="flex items-center gap-3">
                      {(merchantLogoPreview || merchantLogoFile) && (
                        <div className="h-10 w-10 rounded-lg bg-secondary overflow-hidden">
                          <img src={merchantLogoFile ? URL.createObjectURL(merchantLogoFile) : merchantLogoPreview} alt="" className="h-full w-full object-contain" />
                        </div>
                      )}
                      <Input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && setMerchantLogoFile(e.target.files[0])} className="bg-secondary border-border" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <Switch checked={bkashConfig.is_live} onCheckedChange={(v) => setBkashConfig({ ...bkashConfig, is_live: v, base_url: v ? 'https://tokenized.pay.bka.sh/v1.2.0-beta' : 'https://tokenized.sandbox.bka.sh/v1.2.0-beta' })} />
                        <Label className="text-foreground">{bkashConfig.is_live ? 'Live Mode' : 'Sandbox Mode'}</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch checked={bkashConfig.is_enabled} onCheckedChange={(v) => setBkashConfig({ ...bkashConfig, is_enabled: v })} />
                        <Label className="text-foreground">{bkashConfig.is_enabled ? 'Enabled' : 'Disabled'}</Label>
                      </div>
                    </div>
                    <Button onClick={saveBkashConfig} disabled={savingMerchant}>
                      <Save className="mr-2 h-4 w-4" />
                      {savingMerchant ? 'Saving...' : 'Save Configuration'}
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </TabsContent>

        {/* INTERNATIONAL TAB */}
        <TabsContent value="international">
          <div className="space-y-4">
            <Card className="bg-card border-border/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <Globe className="h-6 w-6 text-blue-500" />
                  </div>
                  <div>
                    <CardTitle className="text-foreground">Paddle Merchant</CardTitle>
                    <CardDescription>Accept international card payments via Paddle</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={paddleConfig.is_enabled ? 'default' : 'secondary'}>
                    {paddleConfig.id ? (paddleConfig.is_enabled ? 'Connected' : 'Disabled') : 'Not Configured'}
                  </Badge>
                  <Button variant="outline" onClick={() => setPaddleConfigOpen(!paddleConfigOpen)}>
                    {paddleConfigOpen ? 'Close' : 'Configure'}
                  </Button>
                </div>
              </CardHeader>
              {paddleConfigOpen && (
                <CardContent className="space-y-4 border-t border-border/50 pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-foreground">Vendor ID</Label>
                      <Input value={paddleConfig.app_key} onChange={(e) => setPaddleConfig({ ...paddleConfig, app_key: e.target.value })} className="bg-secondary border-border" placeholder="Enter Vendor ID" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-foreground">API Key</Label>
                      <Input type="password" value={paddleConfig.app_secret} onChange={(e) => setPaddleConfig({ ...paddleConfig, app_secret: e.target.value })} className="bg-secondary border-border" placeholder="Enter API Key" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-foreground">Public Key (for webhook verification)</Label>
                    <Input value={paddleConfig.username} onChange={(e) => setPaddleConfig({ ...paddleConfig, username: e.target.value })} className="bg-secondary border-border" placeholder="Enter Public Key" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-foreground">Default Product ID</Label>
                    <Input value={paddleConfig.password} onChange={(e) => setPaddleConfig({ ...paddleConfig, password: e.target.value })} className="bg-secondary border-border" placeholder="e.g. pro_01abc..." />
                    <p className="text-xs text-muted-foreground">Create a product in your Paddle dashboard and paste its ID here (e.g. <code>pro_...</code>)</p>
                  </div>
                  {/* Logo Upload */}
                  <div className="space-y-1">
                    <Label className="text-foreground">Paddle Logo / Icon</Label>
                    <div className="flex items-center gap-3">
                      {(paddleLogoPreview || paddleLogoFile) && (
                        <div className="h-10 w-10 rounded-lg bg-secondary overflow-hidden">
                          <img src={paddleLogoFile ? URL.createObjectURL(paddleLogoFile) : paddleLogoPreview} alt="" className="h-full w-full object-contain" />
                        </div>
                      )}
                      <Input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && setPaddleLogoFile(e.target.files[0])} className="bg-secondary border-border" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <Switch checked={paddleConfig.is_live} onCheckedChange={(v) => setPaddleConfig({ ...paddleConfig, is_live: v, base_url: v ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com' })} />
                        <Label className="text-foreground">{paddleConfig.is_live ? 'Live Mode' : 'Sandbox Mode'}</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch checked={paddleConfig.is_enabled} onCheckedChange={(v) => setPaddleConfig({ ...paddleConfig, is_enabled: v })} />
                        <Label className="text-foreground">{paddleConfig.is_enabled ? 'Enabled' : 'Disabled'}</Label>
                      </div>
                    </div>
                    <Button onClick={async () => {
                      setSavingPaddle(true);
                      let logoUrl = paddleLogoPreview;
                      if (paddleLogoFile) {
                        try { logoUrl = await uploadLogo(paddleLogoFile); } catch { toast.error('Failed to upload logo'); setSavingPaddle(false); return; }
                      }
                      const payload = {
                        provider: 'paddle',
                        app_key: paddleConfig.app_key,
                        app_secret: paddleConfig.app_secret,
                        username: paddleConfig.username,
                        password: paddleConfig.password || '',
                        base_url: paddleConfig.base_url,
                        is_live: paddleConfig.is_live,
                        is_enabled: paddleConfig.is_enabled,
                      };
                      if (paddleConfig.id) {
                        const { error } = await supabase.from('merchant_config').update(payload).eq('id', paddleConfig.id);
                        if (error) { toast.error(error.message); setSavingPaddle(false); return; }
                      } else {
                        const { error } = await supabase.from('merchant_config').insert([payload]);
                        if (error) { toast.error(error.message); setSavingPaddle(false); return; }
                      }
                      // Sync to payment_methods
                      const methodPayload = {
                        name: 'Paddle',
                        category: 'international',
                        method_type: 'merchant',
                        is_active: paddleConfig.is_enabled,
                        logo_url: logoUrl,
                        account_number: '',
                        custom_fields: JSON.parse('[]'),
                        bank_details: JSON.parse('{}'),
                        instructions: 'Pay with Card / Global Payment via Paddle',
                        account_type: 'merchant',
                      };
                      const { data: existing } = await supabase.from('payment_methods').select('id').eq('category', 'international').eq('name', 'Paddle').maybeSingle();
                      if (existing) {
                        await supabase.from('payment_methods').update(methodPayload).eq('id', existing.id);
                      } else {
                        await supabase.from('payment_methods').insert([methodPayload]);
                      }
                      toast.success('Paddle configuration saved');
                      setSavingPaddle(false);
                      setPaddleLogoFile(null);
                      fetchData();
                    }} disabled={savingPaddle}>
                      <Save className="mr-2 h-4 w-4" />
                      {savingPaddle ? 'Saving...' : 'Save Configuration'}
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </TabsContent>

        {/* MANUAL TAB */}
        <TabsContent value="manual">
          <Tabs defaultValue="mobile" className="space-y-4">
            <TabsList className="bg-secondary">
              <TabsTrigger value="mobile"><Smartphone className="mr-2 h-4 w-4" />Mobile Banking</TabsTrigger>
              <TabsTrigger value="bank"><Building2 className="mr-2 h-4 w-4" />Bank Payment</TabsTrigger>
            </TabsList>

            <TabsContent value="mobile">
              <div className="flex justify-end mb-4">
                <Button onClick={() => openAddMethod('mobile_banking')}><Plus className="mr-2 h-4 w-4" />Add Mobile Banking</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mobileMethods.map(renderMethodCard)}
                {mobileMethods.length === 0 && (
                  <Card className="bg-card border-border/50 col-span-full">
                    <CardContent className="py-12 text-center">
                      <Smartphone className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No mobile banking methods added yet</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="bank">
              <div className="flex justify-end mb-4">
                <Button onClick={() => openAddMethod('bank')}><Plus className="mr-2 h-4 w-4" />Add Bank Account</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {bankMethods.map(renderMethodCard)}
                {bankMethods.length === 0 && (
                  <Card className="bg-card border-border/50 col-span-full">
                    <CardContent className="py-12 text-center">
                      <Building2 className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No bank payment methods added yet</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>

      {/* ADD/EDIT METHOD DIALOG */}
      <Dialog open={methodDialog} onOpenChange={setMethodDialog}>
        <DialogContent className="bg-card border-border/50 max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {editingMethod ? 'Edit' : 'Add'} {dialogCategory === 'mobile_banking' ? 'Mobile Banking' : 'Bank Payment'} Method
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label className="text-foreground">Method Name</Label>
              <Input placeholder={dialogCategory === 'mobile_banking' ? 'e.g. bKash, Nagad, Rocket' : 'e.g. Dutch Bangla Bank'} value={methodForm.name} onChange={(e) => setMethodForm({ ...methodForm, name: e.target.value })} className="bg-secondary border-border" />
            </div>

            <div className="space-y-1">
              <Label className="text-foreground">Account Number</Label>
              <Input placeholder="Account number" value={methodForm.account_number} onChange={(e) => setMethodForm({ ...methodForm, account_number: e.target.value })} className="bg-secondary border-border" />
            </div>

            {dialogCategory === 'mobile_banking' && (
              <div className="space-y-1">
                <Label className="text-foreground">Account Type</Label>
                <Select value={methodForm.account_type} onValueChange={(v) => setMethodForm({ ...methodForm, account_type: v })}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="personal">Personal</SelectItem>
                    <SelectItem value="merchant">Merchant</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {dialogCategory === 'bank' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-foreground">Bank Name</Label>
                    <Input value={methodForm.bank_details.bank_name || ''} onChange={(e) => setMethodForm({ ...methodForm, bank_details: { ...methodForm.bank_details, bank_name: e.target.value } })} className="bg-secondary border-border" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-foreground">Account Name</Label>
                    <Input value={methodForm.bank_details.account_name || ''} onChange={(e) => setMethodForm({ ...methodForm, bank_details: { ...methodForm.bank_details, account_name: e.target.value } })} className="bg-secondary border-border" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-foreground">Branch Name</Label>
                    <Input value={methodForm.bank_details.branch_name || ''} onChange={(e) => setMethodForm({ ...methodForm, bank_details: { ...methodForm.bank_details, branch_name: e.target.value } })} className="bg-secondary border-border" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-foreground">Routing Number</Label>
                    <Input value={methodForm.bank_details.routing_number || ''} onChange={(e) => setMethodForm({ ...methodForm, bank_details: { ...methodForm.bank_details, routing_number: e.target.value } })} className="bg-secondary border-border" />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-foreground">Swift Code (optional)</Label>
                  <Input value={methodForm.bank_details.swift_code || ''} onChange={(e) => setMethodForm({ ...methodForm, bank_details: { ...methodForm.bank_details, swift_code: e.target.value } })} className="bg-secondary border-border" />
                </div>
              </>
            )}

            <div className="space-y-1">
              <Label className="text-foreground">Payment Instructions</Label>
              <Textarea placeholder="Step-by-step payment guide..." value={methodForm.instructions} onChange={(e) => setMethodForm({ ...methodForm, instructions: e.target.value })} className="bg-secondary border-border" rows={3} />
            </div>

            {/* Logo Upload */}
            <div className="space-y-1">
              <Label className="text-foreground">Logo / Icon</Label>
              <div className="flex items-center gap-3">
                {(editingMethod?.logo_url || logoFile) && (
                  <div className="h-10 w-10 rounded-lg bg-secondary overflow-hidden">
                    <img src={logoFile ? URL.createObjectURL(logoFile) : editingMethod?.logo_url} alt="" className="h-full w-full object-contain" />
                  </div>
                )}
                <Input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && setLogoFile(e.target.files[0])} className="bg-secondary border-border" />
              </div>
            </div>

            {/* Custom Fields Builder */}
            <div className="space-y-3 border-t border-border/30 pt-4">
              <div className="flex items-center justify-between">
                <Label className="text-foreground">Custom Fields</Label>
                <Button variant="outline" size="sm" onClick={addCustomField}><Plus className="mr-1 h-3 w-3" />Add Field</Button>
              </div>
              {methodForm.custom_fields.map((field, i) => (
                <div key={i} className="flex gap-2 items-start bg-secondary/30 p-3 rounded-lg">
                  <div className="flex-1 space-y-2">
                    <Input placeholder="Field Label" value={field.label} onChange={(e) => updateCustomField(i, { label: e.target.value })} className="bg-secondary border-border text-sm" />
                    <div className="flex gap-2 items-center">
                      <Select value={field.type} onValueChange={(v: any) => updateCustomField(i, { type: v })}>
                        <SelectTrigger className="bg-secondary border-border w-32 text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="text">Text</SelectItem>
                          <SelectItem value="number">Number</SelectItem>
                          <SelectItem value="file">File Upload</SelectItem>
                          <SelectItem value="textarea">Textarea</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="flex items-center gap-1">
                        <Switch checked={field.required} onCheckedChange={(v) => updateCustomField(i, { required: v })} />
                        <span className="text-xs text-muted-foreground">Required</span>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeCustomField(i)}><X className="h-4 w-4" /></Button>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMethodDialog(false)}>Cancel</Button>
            <Button onClick={saveMethod}><Save className="mr-2 h-4 w-4" />Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
