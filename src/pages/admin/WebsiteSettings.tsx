import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Save, Plus, Trash2, Mail, MailOpen, Upload, Star } from "lucide-react";

// Helper to upsert site_content
function useUpsertContent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ section, content }: { section: string; content: any }) => {
      const { error } = await supabase.from("site_content" as any).upsert({ section, content, updated_at: new Date().toISOString() }, { onConflict: "section" });
      if (error) throw error;
    },
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: ["site-content", v.section] });
      toast.success("Saved!");
    },
    onError: () => toast.error("Failed to save"),
  });
}

function useContentSection(section: string) {
  return useQuery({
    queryKey: ["site-content", section],
    queryFn: async () => {
      const { data } = await supabase.from("site_content" as any).select("content").eq("section", section).maybeSingle() as any;
      return data?.content as any;
    },
  });
}

// ===== HERO TAB =====
function HeroTab() {
  const { data } = useContentSection("hero");
  const upsert = useUpsertContent();
  const [form, setForm] = useState<any>(null);
  const d = form ?? data ?? {};
  if (data && !form) setTimeout(() => setForm(data), 0);

  return (
    <Card>
      <CardHeader><CardTitle>Hero Section</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="text-sm text-muted-foreground">Headline Line 1</label><Input value={d.headline || ""} onChange={(e) => setForm({ ...d, headline: e.target.value })} /></div>
          <div><label className="text-sm text-muted-foreground">Headline Line 2</label><Input value={d.headline_line2 || ""} onChange={(e) => setForm({ ...d, headline_line2: e.target.value })} /></div>
          <div><label className="text-sm text-muted-foreground">Highlight Word</label><Input value={d.highlight_word || ""} onChange={(e) => setForm({ ...d, highlight_word: e.target.value })} /></div>
          <div><label className="text-sm text-muted-foreground">Badge Text</label><Input value={d.badge_text || ""} onChange={(e) => setForm({ ...d, badge_text: e.target.value })} /></div>
        </div>
        <div><label className="text-sm text-muted-foreground">Subtext</label><Textarea value={d.subtext || ""} onChange={(e) => setForm({ ...d, subtext: e.target.value })} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="text-sm text-muted-foreground">Button 1 Text</label><Input value={d.button1_text || ""} onChange={(e) => setForm({ ...d, button1_text: e.target.value })} /></div>
          <div><label className="text-sm text-muted-foreground">Button 1 Link</label><Input value={d.button1_link || ""} onChange={(e) => setForm({ ...d, button1_link: e.target.value })} /></div>
          <div><label className="text-sm text-muted-foreground">Button 2 Text</label><Input value={d.button2_text || ""} onChange={(e) => setForm({ ...d, button2_text: e.target.value })} /></div>
          <div><label className="text-sm text-muted-foreground">WhatsApp Number</label><Input value={d.whatsapp_number || ""} onChange={(e) => setForm({ ...d, whatsapp_number: e.target.value })} /></div>
        </div>
        <Button onClick={() => upsert.mutate({ section: "hero", content: d })} disabled={upsert.isPending}><Save className="mr-2 h-4 w-4" />Save Hero</Button>
      </CardContent>
    </Card>
  );
}

// ===== ABOUT TAB =====
function AboutTab() {
  const { data } = useContentSection("about");
  const upsert = useUpsertContent();
  const [form, setForm] = useState<any>(null);
  const d = form ?? data ?? { stats: [] };
  if (data && !form) setTimeout(() => setForm(data), 0);

  const updateStat = (i: number, key: string, val: string) => {
    const stats = [...(d.stats || [])];
    stats[i] = { ...stats[i], [key]: val };
    setForm({ ...d, stats });
  };

  return (
    <Card>
      <CardHeader><CardTitle>About Section</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div><label className="text-sm text-muted-foreground">Title</label><Input value={d.title || ""} onChange={(e) => setForm({ ...d, title: e.target.value })} /></div>
        <div><label className="text-sm text-muted-foreground">Description</label><Textarea value={d.description || ""} onChange={(e) => setForm({ ...d, description: e.target.value })} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          {(d.stats || []).map((s: any, i: number) => (
            <div key={i} className="rounded-lg border border-border/50 p-3 space-y-2">
              <Input placeholder="Value" value={s.value || ""} onChange={(e) => updateStat(i, "value", e.target.value)} />
              <Input placeholder="Label" value={s.label || ""} onChange={(e) => updateStat(i, "label", e.target.value)} />
            </div>
          ))}
        </div>
        <Button onClick={() => upsert.mutate({ section: "about", content: d })} disabled={upsert.isPending}><Save className="mr-2 h-4 w-4" />Save About</Button>
      </CardContent>
    </Card>
  );
}

// ===== CTA TAB =====
function CTATab() {
  const { data } = useContentSection("cta");
  const upsert = useUpsertContent();
  const [form, setForm] = useState<any>(null);
  const d = form ?? data ?? {};
  if (data && !form) setTimeout(() => setForm(data), 0);

  return (
    <Card>
      <CardHeader><CardTitle>CTA Section</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="text-sm text-muted-foreground">Title</label><Input value={d.title || ""} onChange={(e) => setForm({ ...d, title: e.target.value })} /></div>
          <div><label className="text-sm text-muted-foreground">Highlight</label><Input value={d.highlight || ""} onChange={(e) => setForm({ ...d, highlight: e.target.value })} /></div>
        </div>
        <div><label className="text-sm text-muted-foreground">Description</label><Textarea value={d.description || ""} onChange={(e) => setForm({ ...d, description: e.target.value })} /></div>
        <div><label className="text-sm text-muted-foreground">Button Text</label><Input value={d.button_text || ""} onChange={(e) => setForm({ ...d, button_text: e.target.value })} /></div>
        <Button onClick={() => upsert.mutate({ section: "cta", content: d })} disabled={upsert.isPending}><Save className="mr-2 h-4 w-4" />Save CTA</Button>
      </CardContent>
    </Card>
  );
}

// ===== CONTACT INFO TAB =====
function ContactInfoTab() {
  const { data } = useContentSection("contact");
  const upsert = useUpsertContent();
  const [form, setForm] = useState<any>(null);
  const d = form ?? data ?? {};
  if (data && !form) setTimeout(() => setForm(data), 0);

  return (
    <Card>
      <CardHeader><CardTitle>Contact Info</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div><label className="text-sm text-muted-foreground">Phone</label><Input value={d.phone || ""} onChange={(e) => setForm({ ...d, phone: e.target.value })} /></div>
        <div><label className="text-sm text-muted-foreground">Address</label><Input value={d.address || ""} onChange={(e) => setForm({ ...d, address: e.target.value })} /></div>
        <div><label className="text-sm text-muted-foreground">Facebook Page Link</label><Input value={d.facebook_link || ""} onChange={(e) => setForm({ ...d, facebook_link: e.target.value })} /></div>
        <Button onClick={() => upsert.mutate({ section: "contact", content: d })} disabled={upsert.isPending}><Save className="mr-2 h-4 w-4" />Save Contact Info</Button>
      </CardContent>
    </Card>
  );
}

// ===== TECH STACK TAB =====
function TechStackTab() {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["site-table", "site_tech_stack"],
    queryFn: async () => { const { data } = await supabase.from("site_tech_stack" as any).select("*").order("sort_order"); return data || []; },
  });
  const [name, setName] = useState("");

  const uploadIcon = async (file: File, itemId: string) => {
    const ext = file.name.split(".").pop();
    const path = `tech-stack/${itemId}.${ext}`;
    const { error: ue } = await supabase.storage.from("site-assets").upload(path, file, { upsert: true });
    if (ue) { toast.error("Upload failed"); return; }
    const { data: { publicUrl } } = supabase.storage.from("site-assets").getPublicUrl(path);
    await supabase.from("site_tech_stack" as any).update({ icon_url: publicUrl }).eq("id", itemId);
    qc.invalidateQueries({ queryKey: ["site-table", "site_tech_stack"] });
    toast.success("Icon uploaded");
  };

  const add = async () => {
    if (!name.trim()) return;
    await supabase.from("site_tech_stack" as any).insert({ name: name.trim(), sort_order: items.length });
    setName("");
    qc.invalidateQueries({ queryKey: ["site-table", "site_tech_stack"] });
  };

  const remove = async (id: string) => {
    await supabase.from("site_tech_stack" as any).delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["site-table", "site_tech_stack"] });
  };

  return (
    <Card>
      <CardHeader><CardTitle>Tech Stack</CardTitle></CardHeader>
      <CardContent>
        <div className="mb-4 flex gap-2">
          <Input placeholder="Tool name" value={name} onChange={(e) => setName(e.target.value)} />
          <Button onClick={add}><Plus className="mr-1 h-4 w-4" />Add</Button>
        </div>
        <Table>
          <TableHeader><TableRow><TableHead>Icon</TableHead><TableHead>Name</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {items.map((item: any) => (
              <TableRow key={item.id}>
                <TableCell>
                  {item.icon_url ? <img src={item.icon_url} className="h-6 w-6 object-contain" /> : <span className="text-muted-foreground">—</span>}
                  <label className="ml-2 cursor-pointer text-xs text-primary hover:underline">
                    <Upload className="inline h-3 w-3" /> Upload
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadIcon(e.target.files[0], item.id)} />
                  </label>
                </TableCell>
                <TableCell>{item.name}</TableCell>
                <TableCell><Button variant="ghost" size="sm" onClick={() => remove(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

// ===== PORTFOLIO TAB =====
function PortfolioTab() {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["site-table", "site_portfolio"],
    queryFn: async () => { const { data } = await supabase.from("site_portfolio" as any).select("*").order("sort_order"); return data || []; },
  });
  const [form, setForm] = useState({ title: "", category: "", project_link: "" });

  const uploadImage = async (file: File, itemId: string) => {
    const ext = file.name.split(".").pop();
    const path = `portfolio/${itemId}.${ext}`;
    await supabase.storage.from("site-assets").upload(path, file, { upsert: true });
    const { data: { publicUrl } } = supabase.storage.from("site-assets").getPublicUrl(path);
    await supabase.from("site_portfolio" as any).update({ image_url: publicUrl }).eq("id", itemId);
    qc.invalidateQueries({ queryKey: ["site-table", "site_portfolio"] });
    toast.success("Image uploaded");
  };

  const add = async () => {
    if (!form.title.trim()) return;
    await supabase.from("site_portfolio" as any).insert({ ...form, sort_order: items.length });
    setForm({ title: "", category: "", project_link: "" });
    qc.invalidateQueries({ queryKey: ["site-table", "site_portfolio"] });
  };

  const remove = async (id: string) => {
    await supabase.from("site_portfolio" as any).delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["site-table", "site_portfolio"] });
  };

  return (
    <Card>
      <CardHeader><CardTitle>Portfolio</CardTitle></CardHeader>
      <CardContent>
        <div className="mb-4 grid gap-2 sm:grid-cols-4">
          <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <Input placeholder="Project Link" value={form.project_link} onChange={(e) => setForm({ ...form, project_link: e.target.value })} />
          <Button onClick={add}><Plus className="mr-1 h-4 w-4" />Add</Button>
        </div>
        <Table>
          <TableHeader><TableRow><TableHead>Image</TableHead><TableHead>Title</TableHead><TableHead>Category</TableHead><TableHead>Link</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {items.map((item: any) => (
              <TableRow key={item.id}>
                <TableCell>
                  {item.image_url ? <img src={item.image_url} className="h-10 w-16 rounded object-cover" /> : "—"}
                  <label className="ml-1 cursor-pointer text-xs text-primary hover:underline">
                    <Upload className="inline h-3 w-3" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0], item.id)} />
                  </label>
                </TableCell>
                <TableCell>{item.title}</TableCell>
                <TableCell>{item.category}</TableCell>
                <TableCell className="max-w-[120px] truncate">{item.project_link || "—"}</TableCell>
                <TableCell><Button variant="ghost" size="sm" onClick={() => remove(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

// ===== MANUAL TESTIMONIALS SUB-TAB =====
function ManualTestimonialsSubTab() {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["site-table", "site_testimonials"],
    queryFn: async () => { const { data } = await supabase.from("site_testimonials" as any).select("*").order("sort_order"); return data || []; },
  });
  const [form, setForm] = useState({ client_name: "", role: "", feedback: "", rating: 5 });

  const uploadAvatar = async (file: File, itemId: string) => {
    const ext = file.name.split(".").pop();
    const path = `avatars/${itemId}.${ext}`;
    await supabase.storage.from("site-assets").upload(path, file, { upsert: true });
    const { data: { publicUrl } } = supabase.storage.from("site-assets").getPublicUrl(path);
    await supabase.from("site_testimonials" as any).update({ avatar_url: publicUrl }).eq("id", itemId);
    qc.invalidateQueries({ queryKey: ["site-table", "site_testimonials"] });
    toast.success("Avatar uploaded");
  };

  const add = async () => {
    if (!form.client_name.trim()) return;
    await supabase.from("site_testimonials" as any).insert({ ...form, sort_order: items.length });
    setForm({ client_name: "", role: "", feedback: "", rating: 5 });
    qc.invalidateQueries({ queryKey: ["site-table", "site_testimonials"] });
  };

  const remove = async (id: string) => {
    await supabase.from("site_testimonials" as any).delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["site-table", "site_testimonials"] });
  };

  return (
    <Card>
      <CardHeader><CardTitle>Manual Testimonials</CardTitle></CardHeader>
      <CardContent>
        <div className="mb-4 space-y-2">
          <div className="grid gap-2 sm:grid-cols-3">
            <Input placeholder="Client Name" value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} />
            <Input placeholder="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Rating:</span>
              {[1, 2, 3, 4, 5].map((r) => (
                <button key={r} onClick={() => setForm({ ...form, rating: r })}><Star className={`h-4 w-4 ${r <= form.rating ? "fill-primary text-primary" : "text-muted-foreground/30"}`} /></button>
              ))}
            </div>
          </div>
          <Textarea placeholder="Feedback" value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} />
          <Button onClick={add}><Plus className="mr-1 h-4 w-4" />Add Testimonial</Button>
        </div>
        <Table>
          <TableHeader><TableRow><TableHead>Avatar</TableHead><TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead>Rating</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {items.map((item: any) => (
              <TableRow key={item.id}>
                <TableCell>
                  {item.avatar_url ? <img src={item.avatar_url} className="h-8 w-8 rounded-full object-cover" /> : "—"}
                  <label className="ml-1 cursor-pointer text-xs text-primary hover:underline">
                    <Upload className="inline h-3 w-3" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadAvatar(e.target.files[0], item.id)} />
                  </label>
                </TableCell>
                <TableCell>{item.client_name}</TableCell>
                <TableCell>{item.role}</TableCell>
                <TableCell><div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3 w-3 ${i < item.rating ? "fill-primary text-primary" : "text-muted-foreground/30"}`} />)}</div></TableCell>
                <TableCell><Button variant="ghost" size="sm" onClick={() => remove(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

// ===== CLIENT REVIEWS SUB-TAB =====
function ClientReviewsSubTab() {
  const qc = useQueryClient();
  const { data: reviews = [] } = useQuery({
    queryKey: ["admin-reviews"],
    queryFn: async () => {
      const { data } = await supabase.from("reviews" as any).select("*").order("created_at", { ascending: false });
      if (!data || data.length === 0) return [];
      // Fetch profiles and projects for display
      const clientIds = [...new Set((data as any[]).map((r: any) => r.client_id))];
      const projectIds = [...new Set((data as any[]).map((r: any) => r.project_id))];
      const [{ data: profiles }, { data: projects }] = await Promise.all([
        supabase.from("profiles").select("id, full_name").in("id", clientIds),
        supabase.from("projects").select("id, title").in("id", projectIds),
      ]);
      const profileMap = Object.fromEntries((profiles || []).map((p: any) => [p.id, p.full_name]));
      const projectMap = Object.fromEntries((projects || []).map((p: any) => [p.id, p.title]));
      return (data as any[]).map((r: any) => ({ ...r, client_name: profileMap[r.client_id] || 'Unknown', project_title: projectMap[r.project_id] || 'Unknown' }));
    },
  });

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("reviews" as any).update({ status }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-reviews"] });
    toast.success(`Review ${status}`);
  };

  const deleteReview = async (id: string) => {
    await supabase.from("reviews" as any).delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-reviews"] });
    toast.success("Review deleted");
  };

  const addToTestimonials = async (review: any) => {
    const { data: existing } = await supabase.from("site_testimonials" as any).select("id").order("sort_order", { ascending: false }).limit(1);
    const nextOrder = existing && existing.length > 0 ? (existing[0] as any).sort_order + 1 : 0;
    await supabase.from("site_testimonials" as any).insert({
      client_name: review.client_name,
      feedback: review.message,
      rating: review.rating,
      role: review.project_title,
      sort_order: nextOrder,
    });
    if (review.status !== 'approved') {
      await supabase.from("reviews" as any).update({ status: 'approved' }).eq("id", review.id);
    }
    qc.invalidateQueries({ queryKey: ["admin-reviews"] });
    qc.invalidateQueries({ queryKey: ["site-table", "site_testimonials"] });
    toast.success("Added to homepage testimonials!");
  };

  return (
    <Card>
      <CardHeader><CardTitle>Client Reviews</CardTitle></CardHeader>
      <CardContent>
        {reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">No client reviews yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reviews.map((r: any) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.client_name}</TableCell>
                  <TableCell>{r.project_title}</TableCell>
                  <TableCell>
                    <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3 w-3 ${i < r.rating ? "fill-primary text-primary" : "text-muted-foreground/30"}`} />)}</div>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">{r.message}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${r.status === 'approved' ? 'bg-green-500/20 text-green-400 border-green-500/30' : r.status === 'rejected' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'}`}>
                      {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {r.status !== 'approved' && (
                        <Button variant="ghost" size="sm" onClick={() => updateStatus(r.id, 'approved')} className="text-green-400 hover:text-green-300">Approve</Button>
                      )}
                      {r.status !== 'rejected' && (
                        <Button variant="ghost" size="sm" onClick={() => updateStatus(r.id, 'rejected')} className="text-red-400 hover:text-red-300">Reject</Button>
                      )}
                      {r.status === 'approved' && (
                        <Button variant="ghost" size="sm" onClick={() => addToTestimonials(r)} className="text-primary hover:text-primary/80">
                          <Plus className="mr-1 h-3 w-3" />Add to Testimonials
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => deleteReview(r.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

// ===== TESTIMONIALS TAB (with sub-tabs) =====
function TestimonialsTab() {
  return (
    <Tabs defaultValue="manual" className="w-full">
      <TabsList>
        <TabsTrigger value="manual">Manual Testimonials</TabsTrigger>
        <TabsTrigger value="reviews">Client Reviews</TabsTrigger>
      </TabsList>
      <TabsContent value="manual"><ManualTestimonialsSubTab /></TabsContent>
      <TabsContent value="reviews"><ClientReviewsSubTab /></TabsContent>
    </Tabs>
  );
}

// ===== FOOTER LINKS TAB =====
function FooterLinksTab() {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["site-table", "site_footer_links"],
    queryFn: async () => { const { data } = await supabase.from("site_footer_links" as any).select("*").order("sort_order"); return data || []; },
  });
  const [form, setForm] = useState({ label: "", url: "" });

  const add = async () => {
    if (!form.label.trim()) return;
    await supabase.from("site_footer_links" as any).insert({ ...form, sort_order: items.length });
    setForm({ label: "", url: "" });
    qc.invalidateQueries({ queryKey: ["site-table", "site_footer_links"] });
  };

  const remove = async (id: string) => {
    await supabase.from("site_footer_links" as any).delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["site-table", "site_footer_links"] });
  };

  return (
    <Card>
      <CardHeader><CardTitle>Footer Links</CardTitle></CardHeader>
      <CardContent>
        <div className="mb-4 flex gap-2">
          <Input placeholder="Label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
          <Input placeholder="URL" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          <Button onClick={add}><Plus className="mr-1 h-4 w-4" />Add</Button>
        </div>
        <Table>
          <TableHeader><TableRow><TableHead>Label</TableHead><TableHead>URL</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {items.map((item: any) => (
              <TableRow key={item.id}>
                <TableCell>{item.label}</TableCell>
                <TableCell>{item.url}</TableCell>
                <TableCell><Button variant="ghost" size="sm" onClick={() => remove(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

// ===== CONTACT MESSAGES TAB =====
function ContactMessagesTab() {
  const qc = useQueryClient();
  const { data: messages = [] } = useQuery({
    queryKey: ["contact-messages"],
    queryFn: async () => { const { data } = await supabase.from("contact_messages" as any).select("*").order("created_at", { ascending: false }); return data || []; },
  });

  const toggleRead = async (id: string, isRead: boolean) => {
    await supabase.from("contact_messages" as any).update({ is_read: !isRead }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["contact-messages"] });
  };

  const remove = async (id: string) => {
    await supabase.from("contact_messages" as any).delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["contact-messages"] });
  };

  const unreadCount = messages.filter((m: any) => !m.is_read).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Contact Messages {unreadCount > 0 && <Badge variant="destructive">{unreadCount} new</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">No messages yet.</p>
        ) : (
          <div className="space-y-3">
            {messages.map((msg: any) => (
              <div key={msg.id} className={`rounded-lg border p-4 ${msg.is_read ? "border-border/50 bg-card" : "border-primary/30 bg-primary/5"}`}>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{msg.name}</span>
                    <span className="text-xs text-muted-foreground">{msg.email}</span>
                    {!msg.is_read && <Badge variant="default" className="text-[10px]">New</Badge>}
                  </div>
                  <span className="text-xs text-muted-foreground">{new Date(msg.created_at).toLocaleDateString()}</span>
                </div>
                <p className="mb-3 text-sm text-muted-foreground">{msg.message}</p>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => toggleRead(msg.id, msg.is_read)}>
                    {msg.is_read ? <><Mail className="mr-1 h-3 w-3" />Mark Unread</> : <><MailOpen className="mr-1 h-3 w-3" />Mark Read</>}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => remove(msg.id)}><Trash2 className="mr-1 h-3 w-3 text-destructive" />Delete</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ===== MAIN PAGE =====
export default function WebsiteSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Website Settings</h1>
        <p className="text-sm text-muted-foreground">Manage all homepage content from here</p>
      </div>
      <Tabs defaultValue="hero">
        <TabsList className="flex-wrap">
          <TabsTrigger value="hero">Hero</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="tech">Tech Stack</TabsTrigger>
          <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
          <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
          <TabsTrigger value="cta">CTA</TabsTrigger>
          <TabsTrigger value="contact">Contact Info</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="footer">Footer</TabsTrigger>
        </TabsList>
        <TabsContent value="hero"><HeroTab /></TabsContent>
        <TabsContent value="about"><AboutTab /></TabsContent>
        <TabsContent value="tech"><TechStackTab /></TabsContent>
        <TabsContent value="portfolio"><PortfolioTab /></TabsContent>
        <TabsContent value="testimonials"><TestimonialsTab /></TabsContent>
        <TabsContent value="cta"><CTATab /></TabsContent>
        <TabsContent value="contact"><ContactInfoTab /></TabsContent>
        <TabsContent value="messages"><ContactMessagesTab /></TabsContent>
        <TabsContent value="footer"><FooterLinksTab /></TabsContent>
      </Tabs>
    </div>
  );
}
