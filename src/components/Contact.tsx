import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send, MessageCircle } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { toast } from "sonner";

const Contact = () => {
  const { ref, isVisible } = useScrollAnimation();
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error("Please fill in all fields.");
      return;
    }

    toast.success("Message sent! We'll get back to you shortly.");
    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <section id="contact" className="relative py-32">
      <div ref={ref} className="mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Contact
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Let’s build something powerful
          </h2>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div
            className={`rounded-3xl border border-border/50 bg-secondary/20 p-8 transition-all duration-700 ${
              isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
            }`}
          >
            <h3 className="mb-4 text-2xl font-semibold text-foreground">Tell us about your project</h3>
            <p className="mb-8 text-sm leading-relaxed text-muted-foreground">
              Need a premium business website, custom Laravel platform, or workflow automation? Share your goals and we’ll map the best next step.
            </p>
            <div className="space-y-4 text-sm text-muted-foreground">
              <div className="rounded-2xl border border-border/50 bg-card px-5 py-4">
                Fast response for new inquiries
              </div>
              <div className="rounded-2xl border border-border/50 bg-card px-5 py-4">
                Strategy-first approach with modern UI/UX
              </div>
              <div className="rounded-2xl border border-border/50 bg-card px-5 py-4">
                Built for scalability, speed, and growth
              </div>
            </div>
          </div>

          <div
            className={`transition-all duration-700 ${
              isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
            }`}
            style={{ transitionDelay: "120ms" }}
          >
            <form onSubmit={handleSubmit} className="glass-strong rounded-3xl p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  className="rounded-xl border-border/50 bg-secondary/30 text-sm placeholder:text-muted-foreground/50"
                  maxLength={100}
                />
                <Input
                  type="email"
                  placeholder="Email address"
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  className="rounded-xl border-border/50 bg-secondary/30 text-sm placeholder:text-muted-foreground/50"
                  maxLength={255}
                />
              </div>
              <Textarea
                placeholder="Tell us what you want to build"
                value={formData.message}
                onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))}
                className="mt-4 min-h-[160px] rounded-xl border-border/50 bg-secondary/30 text-sm placeholder:text-muted-foreground/50"
                maxLength={1000}
              />
              <Button type="submit" className="mt-4 w-full rounded-xl text-sm font-semibold neon-glow">
                Send Message <Send className="ml-2 h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      <a
        href="https://wa.me/8801XXXXXXXXX"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-110 neon-glow"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="h-5 w-5" />
      </a>
    </section>
  );
};

export default Contact;
