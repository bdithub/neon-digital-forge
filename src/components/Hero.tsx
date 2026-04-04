import { Button } from "@/components/ui/button";
import { ArrowRight, Phone } from "lucide-react";

const Hero = () => {
  return (
    <section className="relative min-h-screen overflow-hidden pt-24">
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 animate-grid-move opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(0 0% 100%) 1px, transparent 1px), linear-gradient(90deg, hsl(0 0% 100%) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />
      </div>

      <div className="absolute left-1/2 top-1/4 h-[540px] w-[540px] -translate-x-1/2 rounded-full bg-primary/[0.06] blur-[160px]" />
      <div className="absolute right-0 top-1/2 h-[360px] w-[360px] rounded-full bg-primary/[0.04] blur-[140px]" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-16 px-6 py-28 lg:flex-row lg:py-36">
        <div className="flex-1 text-center lg:text-left">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-4 py-1.5 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 animate-glow-pulse rounded-full bg-primary" />
            WordPress · Laravel · Automation
          </div>

          <h1 className="mb-8 text-5xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            We Build <span className="text-primary neon-text-glow">Powerful</span>
            <br />
            Websites & Software
          </h1>

          <p className="mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Websiy Agency crafts premium WordPress websites and Laravel web applications built for speed, scale, and long-term growth.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
            <a href="#contact">
              <Button size="lg" className="rounded-full px-8 text-sm font-semibold neon-glow transition-all hover:neon-glow-strong">
                Get Started <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
            <a href="#process">
              <Button
                size="lg"
                variant="ghost"
                className="rounded-full px-8 text-sm text-muted-foreground hover:text-foreground"
              >
                <Phone className="mr-2 h-4 w-4" /> Book a Call
              </Button>
            </a>
          </div>
        </div>

        <div className="flex-1">
          <div className="relative mx-auto max-w-xl">
            <div className="animate-float glass-strong rounded-[28px] p-6 shadow-2xl">
              <div className="mb-6 flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
                <div className="h-2.5 w-2.5 rounded-full bg-muted-foreground/20" />
                <div className="h-2.5 w-2.5 rounded-full bg-muted-foreground/10" />
                <div className="ml-4 h-3 flex-1 rounded-full bg-muted/40" />
              </div>

              <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-2xl border border-border/40 bg-card/70 p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      Deployment
                    </span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
                      Live
                    </span>
                  </div>

                  <div className="space-y-3 font-mono text-xs text-muted-foreground">
                    <div className="flex gap-2">
                      <span className="text-primary/80">const</span>
                      <span className="text-foreground/70">project</span>
                      <span className="text-muted-foreground/40">=</span>
                      <span className="text-foreground/60">launch</span>
                      <span className="text-muted-foreground/40">({