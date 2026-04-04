import { Button } from "@/components/ui/button";
import { ArrowRight, Phone } from "lucide-react";

const Hero = () => {
  return (
    <section className="relative min-h-screen overflow-hidden pt-20">
      {/* Animated grid background */}
      <div className="absolute inset-0 opacity-20">
        <div
          className="absolute inset-0 animate-grid-move"
          style={{
            backgroundImage:
              "linear-gradient(hsl(68 90% 61% / 0.08) 1px, transparent 1px), linear-gradient(90deg, hsl(68 90% 61% / 0.08) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      {/* Glow orb */}
      <div className="absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[120px]" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-12 px-6 py-24 lg:flex-row lg:py-32">
        {/* Left content */}
        <div className="flex-1 text-center lg:text-left">
          <div className="mb-6 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
            🚀 Premium Web & Software Agency
          </div>
          <h1 className="mb-6 text-4xl font-black leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl xl:text-7xl">
            We Build Powerful{" "}
            <span className="text-primary neon-text-glow">Websites</span> &{" "}
            <span className="text-primary neon-text-glow">Software</span>
          </h1>
          <p className="mb-8 max-w-xl text-lg text-muted-foreground lg:text-xl">
            Expert WordPress & Laravel development. We deliver scalable web
            applications, automation, and payment solutions that drive growth.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
            <Button size="lg" className="rounded-full px-8 text-base font-semibold neon-glow">
              Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full border-muted-foreground/30 px-8 text-base hover:border-primary hover:text-primary"
            >
              <Phone className="mr-2 h-5 w-5" /> Book a Call
            </Button>
          </div>
        </div>

        {/* Right - Dashboard mockup */}
        <div className="flex-1">
          <div className="relative mx-auto max-w-lg">
            <div className="animate-float rounded-2xl border border-border bg-card p-6 neon-border-hover">
              {/* Mock top bar */}
              <div className="mb-4 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-destructive" />
                <div className="h-3 w-3 rounded-full bg-yellow-500" />
                <div className="h-3 w-3 rounded-full bg-green-500" />
                <div className="ml-4 h-4 flex-1 rounded bg-secondary" />
              </div>
              {/* Mock code lines */}
              <div className="space-y-3 font-mono text-xs">
                <div className="flex gap-2">
                  <span className="text-primary">const</span>
                  <span className="text-blue-400">app</span>
                  <span className="text-muted-foreground">=</span>
                  <span className="text-orange-400">createApp</span>
                  <span className="text-muted-foreground">({"{"}</span>
                </div>
                <div className="ml-4 flex gap-2">
                  <span className="text-purple-400">framework</span>
                  <span className="text-muted-foreground">:</span>
                  <span className="text-primary">'Laravel'</span>
                  <span className="text-muted-foreground">,</span>
                </div>
                <div className="ml-4 flex gap-2">
                  <span className="text-purple-400">cms</span>
                  <span className="text-muted-foreground">:</span>
                  <span className="text-primary">'WordPress'</span>
                  <span className="text-muted-foreground">,</span>
                </div>
                <div className="ml-4 flex gap-2">
                  <span className="text-purple-400">payment</span>
                  <span className="text-muted-foreground">:</span>
                  <span className="text-primary">'integrated'</span>
                  <span className="text-muted-foreground">,</span>
                </div>
                <div className="text-muted-foreground">{"}"});</div>
                <div className="mt-2 h-px w-full bg-border" />
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                  <span className="text-primary">✓ Deployed successfully</span>
                </div>
              </div>
            </div>
            {/* Floating stats card */}
            <div className="absolute -bottom-4 -left-4 animate-float rounded-xl border border-border bg-card p-4 shadow-lg" style={{ animationDelay: "1s" }}>
              <div className="text-xs text-muted-foreground">Performance</div>
              <div className="text-2xl font-bold text-primary">99.9%</div>
              <div className="text-xs text-muted-foreground">Uptime</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
