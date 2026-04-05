import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send, MessageCircle, Phone, MapPin, Facebook } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/hooks/useSiteContent";

const defaultContact = {
  phone: "+8801XXXXXXXXX",
  address: "Bangladesh",
  facebook_link: "https://facebook.com/websiy",
};

const Contact = () => {
  const { ref, isVisible } = useScrollAnimation();
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const { data: contactInfo } = useSiteContent("contact", defaultContact);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error("Please fill in all fields.");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("contact_messages" as any).insert({
      name: formData.name.trim().slice(0, 100),
      email: formData.email.trim().slice(0, 255),
      message: formData.message.trim().slice(0, 1000),
    });
    setSubmitting(false);
    if (error) {
      toast.error("Failed to send message. Please try again.");
      return;
    }
    toast.success("Message sent! We'll get back to you shortly.");
    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <section id="contact" className="relative py-32">
      <div ref={ref} className="mx-auto max-w-5xl px-6">
        <div className="mb-16 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">Contact</p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">Get in touch</h2>
        </div>

        <div className="grid gap-12 md:grid-cols-2">
          <div className={`space-y-6 transition-all duration-700 ${isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}>
            <h3 className="text-lg font-semibold text-foreground">Contact Info</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Phone className="h-4 w-4 text-primary" />
                <span>{contactInfo.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-primary" />
                <span>{contactInfo.address}</span>
              </div>
              {contactInfo.facebook_link && (
                <a href={contactInfo.facebook_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground">
                  <Facebook className="h-4 w-4 text-primary" />
                  <span>Facebook Page</span>
                </a>
              )}
            </div>
          </div>

          <div className={`transition-all duration-700 ${isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`} style={{ transitionDelay: "150ms" }}>
            <form onSubmit={handleSubmit} className="space-y-4 glass-strong rounded-2xl p-9">
              <Input placeholder="Name" value={formData.name} onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))} className="rounded-xl border-border/50 bg-secondary/30 text-sm placeholder:text-muted-foreground/50" maxLength={100} />
              <Input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))} className="rounded-xl border-border/50 bg-secondary/30 text-sm placeholder:text-muted-foreground/50" maxLength={255} />
              <Textarea placeholder="Message" value={formData.message} onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))} className="min-h-[130px] rounded-xl border-border/50 bg-secondary/30 text-sm placeholder:text-muted-foreground/50" maxLength={1000} />
              <Button type="submit" disabled={submitting} className="w-full rounded-xl text-sm font-medium neon-glow">
                {submitting ? "Sending..." : "Send Message"} <Send className="ml-2 h-3.5 w-3.5" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      <a
        href={`https://wa.me/${contactInfo.phone?.replace(/[^0-9]/g, "")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-24 right-6 z-50 flex h-13 w-13 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-110 neon-glow"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="h-5 w-5" />
      </a>
    </section>
  );
};

export default Contact;
