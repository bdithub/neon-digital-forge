import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Save, Upload, Globe, Share2, Palette, BarChart3 } from "lucide-react";

function useContentSection(section: string) {
  return useQuery({
    queryKey: ["site-content", section],
    queryFn: async () => {
      const { data } = await supabase.from("site_content" as any).select("content").eq("section", section).maybeSingle() as any;
      return data?.content as any;
    },
  });
}

function useUpsertContent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ section, content }: { section: string; content: any }) => {
      const { error } = await supabase.from("site_content" as any).upsert(
        { section, content, updated_at: new Date().toISOString() },
        { onConflict: "section" }
      );
      if (error) throw error;
    },
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: ["site-content", v.section] });
      toast.success("Settings saved!");
    },
    onError: () => toast.error("Failed to save"),
  });
}

function GeneralSeoTab() {
  const { data } = useContentSection("seo_global");
  const upsert = useUpsertContent();
  const [form, setForm] = useState<any>(null);
  const d = form ?? data ?? {};
  useEffect(() => { if (data && !form) setForm(data); }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" /> General SEO</CardTitle>
        <CardDescription>Control global meta tags for search engines</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Meta Title</Label>
          <Input value={d.meta_title || ""} onChange={e => setForm({ ...d, meta_title: e.target.value })} placeholder="Websiy - Digital Agency" />
        </div>
        <div className="space-y-2">
          <Label>Meta Description</Label>
          <Textarea value={d.meta_description || ""} onChange={e => setForm({ ...d, meta_description: e.target.value })} placeholder="We build premium websites..." rows={3} />
        </div>
        <div className="space-y-2">
          <Label>Meta Keywords</Label>
          <Input value={d.meta_keywords || ""} onChange={e => setForm({ ...d, meta_keywords: e.target.value })} placeholder="web design, software, agency" />
        </div>
        <div className="space-y-2">
          <Label>Author Name</Label>
          <Input value={d.author || ""} onChange={e => setForm({ ...d, author: e.target.value })} placeholder="Websiy Agency" />
        </div>
        <Button onClick={() => upsert.mutate({ section: "seo_global", content: form })} disabled={upsert.isPending}>
          <Save className="mr-2 h-4 w-4" /> Save SEO Settings
        </Button>
      </CardContent>
    </Card>
  );
}

function OpenGraphTab() {
  const { data } = useContentSection("seo_og");
  const upsert = useUpsertContent();
  const [form, setForm] = useState<any>(null);
  const d = form ?? data ?? {};
  useEffect(() => { if (data && !form) setForm(data); }, [data]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const path = `seo/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("site-assets").upload(path, file);
    if (error) { toast.error("Upload failed"); return; }
    const { data: urlData } = supabase.storage.from("site-assets").getPublicUrl(path);
    setForm({ ...d, [field]: urlData.publicUrl });
    toast.success("Image uploaded!");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Share2 className="h-5 w-5" /> Open Graph Settings</CardTitle>
        <CardDescription>Control how your site appears when shared on social media</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>OG Title</Label>
          <Input value={d.og_title || ""} onChange={e => setForm({ ...d, og_title: e.target.value })} placeholder="Websiy - Premium Digital Agency" />
        </div>
        <div className="space-y-2">
          <Label>OG Description</Label>
          <Textarea value={d.og_description || ""} onChange={e => setForm({ ...d, og_description: e.target.value })} placeholder="We create stunning websites..." rows={3} />
        </div>
        <div className="space-y-2">
          <Label>OG Image</Label>
          {d.og_image && <img src={d.og_image} alt="OG preview" className="h-32 rounded-md border border-border object-cover" />}
          <Input type="file" accept="image/*" onChange={e => handleImageUpload(e, "og_image")} />
        </div>
        <Button onClick={() => upsert.mutate({ section: "seo_og", content: form })} disabled={upsert.isPending}>
          <Save className="mr-2 h-4 w-4" /> Save OG Settings
        </Button>
      </CardContent>
    </Card>
  );
}

function BrandingTab() {
  const { data } = useContentSection("seo_branding");
  const upsert = useUpsertContent();
  const [form, setForm] = useState<any>(null);
  const d = form ?? data ?? {};
  useEffect(() => { if (data && !form) setForm(data); }, [data]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const path = `branding/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("site-assets").upload(path, file);
    if (error) { toast.error("Upload failed"); return; }
    const { data: urlData } = supabase.storage.from("site-assets").getPublicUrl(path);
    setForm({ ...d, [field]: urlData.publicUrl });
    toast.success("Uploaded!");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Palette className="h-5 w-5" /> Branding Assets</CardTitle>
        <CardDescription>Upload favicon, logo, and social share image</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>Favicon (32×32 PNG)</Label>
          <p className="text-xs text-muted-foreground">Square icon shown in the browser tab. Use 32×32 or 64×64 PNG.</p>
          {d.favicon && <img src={d.favicon} alt="Favicon" className="h-10 w-10 rounded border border-border object-contain" />}
          <Input type="file" accept="image/png,image/x-icon" onChange={e => handleUpload(e, "favicon")} />
        </div>
        <div className="space-y-2">
          <Label>Logo (Header)</Label>
          <p className="text-xs text-muted-foreground">Logo displayed in the website header/navbar. This is separate from the favicon.</p>
          {d.logo && <img src={d.logo} alt="Logo" className="h-16 rounded border border-border object-contain" />}
          <Input type="file" accept="image/*" onChange={e => handleUpload(e, "logo")} />
        </div>
        <div className="space-y-2">
          <Label>Social Share Image (OG Image)</Label>
          <p className="text-xs text-muted-foreground">Image shown when your site is shared on Facebook, Twitter, etc. Recommended: 1200×630px.</p>
          {d.social_image && <img src={d.social_image} alt="Social share" className="h-32 rounded border border-border object-cover" />}
          <Input type="file" accept="image/*" onChange={e => handleUpload(e, "social_image")} />
        </div>
        <Button onClick={() => upsert.mutate({ section: "seo_branding", content: form })} disabled={upsert.isPending}>
          <Save className="mr-2 h-4 w-4" /> Save Branding
        </Button>
      </CardContent>
    </Card>
  );
}

function TrackingTab() {
  const { data } = useContentSection("seo_tracking");
  const upsert = useUpsertContent();
  const [form, setForm] = useState<any>(null);
  const d = form ?? data ?? {};
  useEffect(() => { if (data && !form) setForm(data); }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" /> Tracking Integrations</CardTitle>
        <CardDescription>Connect Google Analytics and Facebook Pixel</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Google Analytics Tracking ID</Label>
          <Input value={d.ga_id || ""} onChange={e => setForm({ ...d, ga_id: e.target.value })} placeholder="G-XXXXXXXXXX" />
          <p className="text-xs text-muted-foreground">Enter your GA4 Measurement ID. The tracking script will be injected automatically.</p>
        </div>
        <div className="space-y-2">
          <Label>Facebook Pixel ID</Label>
          <Input value={d.fb_pixel_id || ""} onChange={e => setForm({ ...d, fb_pixel_id: e.target.value })} placeholder="123456789012345" />
          <p className="text-xs text-muted-foreground">Enter your Facebook Pixel ID. The pixel script will be injected automatically.</p>
        </div>
        <Button onClick={() => upsert.mutate({ section: "seo_tracking", content: form })} disabled={upsert.isPending}>
          <Save className="mr-2 h-4 w-4" /> Save Tracking Settings
        </Button>
      </CardContent>
    </Card>
  );
}

export default function SeoSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-foreground">SEO Settings</h1>
        <p className="text-muted-foreground text-sm">Manage SEO, branding, and tracking integrations</p>
      </div>
      <Tabs defaultValue="general" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="general" className="text-xs sm:text-sm">General SEO</TabsTrigger>
          <TabsTrigger value="og" className="text-xs sm:text-sm">Open Graph</TabsTrigger>
          <TabsTrigger value="branding" className="text-xs sm:text-sm">Branding</TabsTrigger>
          <TabsTrigger value="tracking" className="text-xs sm:text-sm">Tracking</TabsTrigger>
        </TabsList>
        <TabsContent value="general"><GeneralSeoTab /></TabsContent>
        <TabsContent value="og"><OpenGraphTab /></TabsContent>
        <TabsContent value="branding"><BrandingTab /></TabsContent>
        <TabsContent value="tracking"><TrackingTab /></TabsContent>
      </Tabs>
    </div>
  );
}
