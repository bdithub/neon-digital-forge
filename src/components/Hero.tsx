import { Button } from "@/components/ui/button";
import { ArrowRight, Phone } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";

const defaultHero = {
  headline: "We Build Powerful",
  headline_line2: "Websites &",
  highlight_word: "Software",
  subtext: "Expert WordPress & Laravel development. We deliver scalable web applications, automation, and payment solutions that drive growth.",
  badge_text: "Premium Web & Software Agency",
  button1_text: "Get Started",
  button1_link: "#contact",
  button2_text: "Book a Call",
  whatsapp_number: "8801XXXXXXXXX",
};

const Hero = () => {
  const { data: hero } = useSiteContent("hero", defaultHero);

  return (
    <section className="relative min-h-screen overflow-hidden pt-20">
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 animate-grid-move opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(0 0% 100%) 1px, transparent 1px), linear-gradient(90deg, hsl(0 0% 100%) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />
      </div>

      <div className="absolute left-1/2 top-1/4 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.03] blur-[150px]" />
      <div className="absolute right-0 top-1/2 h-[400px] w-[400px] rounded-full bg-primary/[0.02] blur-[120px]" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-16 px-6 py-32 lg:flex-row lg:py-40">
        <div className="flex-1 text-center lg:text-left">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-4 py-1.5 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 animate-glow-pulse rounded-full bg-primary" />
            {hero.badge_text}
          </div>
          <h1 className="mb-8 text-5xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            {hero.headline}
            <br />
            {hero.headline_line2} <span className="text-primary neon-text-glow">{hero.highlight_word}</span>
          </h1>
          <p className="mb-10 max-w-lg text-lg leading-relaxed text-muted-foreground">
            {hero.subtext}
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
            <a href={hero.button1_link}>
              <Button size="lg" className="rounded-full px-9 text-sm font-semibold neon-glow transition-all hover:neon-glow-strong">
                {hero.button1_text} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
            <a
              href={`https://wa.me/${hero.whatsapp_number}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                size="lg"
                variant="ghost"
                className="rounded-full px-9 text-sm text-muted-foreground hover:text-black"
              >
                <Phone className="mr-2 h-4 w-4" /> {hero.button2_text}
              </Button>
            </a>
          </div>
        </div>

        <div className="flex-1">
          <div className="relative mx-auto max-w-md">
            <div className="animate-float glass-strong rounded-2xl p-7">
              <div className="mb-5 flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
                <div className="h-2.5 w-2.5 rounded-full bg-muted-foreground/20" />
                <div className="h-2.5 w-2.5 rounded-full bg-muted-foreground/10" />
                <div className="ml-4 h-3 flex-1 rounded bg-muted/50" />
              </div>
              <div className="space-y-3 font-mono text-[13px] text-muted-foreground">
                <div className="flex gap-2">
                  <span className="text-primary/70">const</span>
                  <span className="text-foreground/60">project</span>
                  <span className="text-muted-foreground/40">=</span>
                  <span className="text-foreground/50">deploy</span>
                  <span className="text-muted-foreground/40">{"{"}</span>
                </div>
                <div className="ml-4 flex gap-2">
                  <span className="text-muted-foreground/60">stack</span>
                  <span className="text-muted-foreground/30">:</span>
                  <span className="text-primary/60">'Laravel + React'</span>
                </div>
                <div className="ml-4 flex gap-2">
                  <span className="text-muted-foreground/60">scale</span>
                  <span className="text-muted-foreground/30">:</span>
                  <span className="text-primary/60">'auto'</span>
                </div>
                <div className="ml-4 flex gap-2">
                  <span className="text-muted-foreground/60">uptime</span>
                  <span className="text-muted-foreground/30">:</span>
                  <span className="text-primary/60">'99.99%'</span>
                </div>
                <div className="text-muted-foreground/40">{"}"});</div>
                <div className="mt-3 h-px w-full bg-border/50" />
                <div className="flex items-center gap-2 pt-1">
                  <div className="h-1.5 w-1.5 animate-glow-pulse rounded-full bg-primary" />
                  <span className="text-[12px] text-primary/60">✓ Deployed to production</span>
                </div>
              </div>
            </div>
            <div
              className="absolute -bottom-6 -left-6 animate-float glass rounded-xl px-5 py-4"
              style={{ animationDelay: "1.5s" }}
            >
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Uptime</div>
              <div className="text-xl font-bold text-primary">99.9%</div>
            </div>
            <div
              className="absolute -right-4 top-8 animate-float glass rounded-xl px-4 py-3"
              style={{ animationDelay: "2.5s" }}
            >
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Speed</div>
              <div className="text-lg font-bold text-foreground">0.3s</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
